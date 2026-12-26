"""
ChromaDB vector store client — stores and queries sponsor profile embeddings.
Uses sentence-transformers for embeddings (no separate embedding API needed).

NOTE: chromadb is imported lazily (inside functions) to avoid the grpc/DLL
import that happens at module load time — which is blocked by some OS policies.
"""
from config import get_settings

settings = get_settings()

# Initialize persistent ChromaDB client
_client = None
_collection = None


def get_chroma_client():
    global _client
    if _client is None:
        import chromadb  # lazy import — avoids grpc DLL at startup
        _client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    return _client


def get_sponsor_collection():
    """Returns the sponsor_profiles ChromaDB collection."""
    global _collection
    if _collection is None:
        from chromadb.utils import embedding_functions  # lazy import
        client = get_chroma_client()
        try:
            ef = embedding_functions.SentenceTransformerEmbeddingFunction(
                model_name="all-MiniLM-L6-v2"
            )
        except Exception:
            # sentence-transformers (torch) not installed, e.g. the slim deploy image:
            # Chroma's built-in ONNX embedder uses the same all-MiniLM-L6-v2 model.
            ef = embedding_functions.DefaultEmbeddingFunction()
        _collection = client.get_or_create_collection(
            name="sponsor_profiles",
            embedding_function=ef,
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def upsert_sponsor(sponsor_id: str, text: str, metadata: dict) -> None:
    """Embed and store a sponsor profile in ChromaDB."""
    collection = get_sponsor_collection()
    collection.upsert(
        ids=[sponsor_id],
        documents=[text],
        metadatas=[metadata],
    )


def query_similar_sponsors(event_text: str, n_results: int = 20) -> list[dict]:
    """
    Find the most similar sponsor profiles to an event description.

    Returns list of dicts with id, document, metadata, distance.
    """
    collection = get_sponsor_collection()
    count = collection.count()
    if count == 0:
        return []

    actual_n = min(n_results, count)
    results = collection.query(
        query_texts=[event_text],
        n_results=actual_n,
        include=["documents", "metadatas", "distances"],
    )

    output = []
    ids = results["ids"][0]
    docs = results["documents"][0]
    metas = results["metadatas"][0]
    distances = results["distances"][0]

    for i, sponsor_id in enumerate(ids):
        output.append({
            "id": sponsor_id,
            "document": docs[i],
            "metadata": metas[i],
            "distance": distances[i],
            "similarity": 1 - distances[i],  # cosine distance → similarity
        })

    return output
