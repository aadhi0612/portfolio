# RAG, lesson 1: the problem and architecture

![RAG preparation and question-answering flow](01-rag-architecture.svg)

[Open the full-size architecture diagram](01-rag-architecture.svg)

## Why RAG?

An LLM may not know private, recently updated or organization-specific information. A model can use reference text supplied with a question, but sending a large document collection with every request can increase processing and cost, and can exceed the model's context limit.

Retrieval-augmented generation (RAG) first searches external information, then supplies selected passages to the model along with the question.

**Example:** A user asks, “How many annual leave days do employees receive?” The system searches policy documents, retrieves the relevant leave-policy passage, and sends that passage and the question to the model. The model constructs an answer based on the passage. The application can include a source reference so the answer can be checked.

## Meaning of RAG

| Term | What it does |
| --- | --- |
| Retrieval | Searches external information and selects potentially relevant passages. |
| Augmentation | Adds those passages to the model input alongside the question and instructions. |
| Generation | The LLM generates an answer using the supplied input. |

## Phase 1: prepare information for search

In the portfolio example: portfolio data → searchable documents → build a search index → store the index for later searches.

1. **Collect sources:** documents might come from PDFs, webpages, text files or databases.
2. **Extract and clean:** turn usable content into text and keep useful source information. Extraction quality matters; an image-only PDF, for example, may need OCR.
3. **Split into chunks:** divide longer content into manageable passages. Keep metadata such as a document name and location so results can be traced back.
4. **Build a searchable index:** store the chunks in a structure that supports retrieval. Keyword search is one option; an embedding-based index is another. A vector database is not required for every RAG system.
5. **Maintain the index:** when a source is added, changed or removed, update the corresponding indexed content so search can reflect the change.

These steps generally happen before questions are answered and again when source content changes. The diagram shows two possible index strategies; it does not assume both are required.

## Phase 2: answer a question

In the portfolio example: visitor's question → search the index → select useful results → send instructions, selected documents and question to a hosted model → stream the generated answer to the terminal. **This is the planned RAG flow, not an assertion that retrieval is already implemented.** Streaming is an interface choice; RAG can also return a complete answer without streaming.

1. **Receive the question.** A follow-up may need recent conversation history to clarify what the user means.
2. **Retrieve candidate passages** from the index using the question or a search query derived from it.
3. **Select context** from the results. Some systems filter or rerank candidates; these are optional improvements, not requirements for a basic implementation.
4. **Build the model input:** combine instructions, the question, selected passages and, if needed, relevant conversation history. Source identifiers can accompany the passages.
5. **Generate the answer** with an LLM. The model receives text; retrieval is performed by the surrounding application or its search service.
6. **Return an answer and sources** when available. Citations help a user inspect the evidence but do not prove that the answer accurately represents it.

If retrieval produces no useful evidence, the application should handle that case—for example, by saying it cannot answer from the available sources rather than inventing an answer.

## Two different types of context

**Conversation history** helps interpret follow-ups such as “summarize that.” **Retrieved passages** provide external evidence for the answer. They are complementary: a model can receive both, but neither is a guarantee of correctness.

## What RAG does not do

- RAG does not normally retrain the model or update its weights. The retrieved material is supplied for a particular request.
- RAG does not guarantee a correct answer. Extraction, chunking, retrieval and generation can each introduce errors.
- A generated source reference must be checked against the actual retrieved source; a citation alone does not prove a claim.
- Embeddings, a vector database and reranking are possible choices, not mandatory components of every RAG system.

## Key terms to revisit

**Chunk:** a portion of source content used as a retrieval unit.  
**Metadata:** information about a chunk, such as its document and location.  
**Index:** a structure that helps locate candidate content.  
**Retrieval:** selecting candidate information for a query.  
**Prompt context:** the information supplied to the LLM for a request.

## Self-check

1. Why might sending every document with every question become impractical?
2. What happens when a document changes after the index was created?
3. What is the difference between conversation history and retrieved evidence?
4. Can a RAG answer be wrong even if it includes a source? Why?

## Next lesson

How source documents become searchable: extraction, metadata and chunking. Embeddings and retrieval strategies will be studied separately.
