# Data Store & Coordinator Architecture Reference

This document outlines the core architecture of the 3-Tier Local-First Data Layer in Ashlar. It defines how data storage, transport, and schema mapping are decoupled and orchestrated using the **Ashlar Coordinator Doctrine**. For a comprehensive guide on what coordinators are and how they operate across the entire library, see the [Coordinator Doctrine Reference](coordinator.md).

In this model, a parent **Data Coordinator Component (`data-ashlar-data-coordinator`)** wraps its child components—a pure **Storage Cache (`data-ashlar-data-store`, optional)** and a **Transport Gateway (`data-ashlar-*-connector`)**—and coordinates the entire data lifecycle with whichever of them are present.

---

## 🧭 The Decoupled 3-Tier Hierarchy (DOM-Tree View)

Below is the visual structure representing how elements are nested in the DOM, isolating storage and transport concerns under the parent coordinator.

```
┌────────────────────────────────────────────────────────────────────────┐
│  DOM: <ul id="documents-module" data-ashlar-data-coordinator>              │
│                                                                        │
│  [COORDINATOR (Parent Brain)]                                          │
│  - Traverses and monitors its DOM children                             │
│  - Captures optimistic writes & request-sync events                    │
│  - Executes JS Ingress/Egress data restructuring                       │
│                                                                        │
│     ┌────────────────────────────────────────────────────────────┐     │
│     │  DOM: <li id="documents" data-ashlar-data-store>  (OPTIONAL)   │     │
│     │                                                            │     │
│     │  [STORAGE CACHE DATABASE (Child 1, optional)]              │     │
│     │  - Standard IndexedDB storage, schemas, & indexes          │     │
│     │  - Pure local queries (filter, sort, search)               │     │
│     │  - Reactive event dispatching to UI tables & lists         │     │
│     │  - ZERO awareness of REST paths, socket URLs, or cookies   │     │
│     └────────────────────────────────────────────────────────────┘     │
│                                                                        │
│     ┌────────────────────────────────────────────────────────────┐     │
│     │  DOM: <li data-ashlar-rest-connector>                          │     │
│     │                                                            │     │
│     │  [TRANSPORT GATEWAY (Child 2)]                             │     │
│     │  - Manages secure connection pathways, endpoints, & sync   │     │
│     │  - Agnostic of store data schema and Ingress/Egress mappers│     │
│     └────────────────────────────────────────────────────────────┘     │
│                                                                        │
│     ┌────────────────────────────────────────────────────────────┐     │
│     │  DOM: <li data-ashlar-api-queue>  (OPTIONAL Child 3)           │     │
│     │                                                            │     │
│     │  [OFFLINE OUTBOX (Child 3, optional)]                      │     │
│     │  - Own IndexedDB database (ashlar_api_queue), separate from    │     │
│     │    the store's cache DB                                    │     │
│     │  - FIFO-per-chain persistence, backoff, auth-pause          │     │
│     │  - Connector- and id-blind — the coordinator executes       │     │
│     │    transport on its ashlar-api-queue:send command               │     │
│     └────────────────────────────────────────────────────────────┘     │
│                                                                        │
│     ┌────────────────────────────────────────────────────────────┐     │
│     │  JS REGISTRY: window.Ashlar.getDataMapper('documents')     │     │
│     │                                                            │     │
│     │  [JS MAPPER LOGIC (Secure Compiled Registry Mapper)]       │     │
│     │  - Defines ingress(serverRaw) and egress(localDb)          │     │
│     │  - Safe against XSS; strict CSP-compliant (no dynamic eval)│     │
│     └────────────────────────────────────────────────────────────┘     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 1. System Flow Diagram

The diagram below maps how the DOM boundary isolates system flows. The UI presentation components interact only with the local Storage child, while the parent Coordinator wires the Storage cache and Transport gateway together.

```mermaid
flowchart TD
    %% DOM Boundaries
    subgraph UI ["1. Presentation Layer (UI)"]
        Table["ashlar-table / Grid"]
        Form["form / Modal Editor"]
    end

    subgraph Subtree ["DOM: data-ashlar-data-coordinator"]
        Coord["data-ashlar-data-coordinator (Parent Orchestrator)"]
        Mapper["Registry Data Mapper (Ingress/Egress)"]
        Store["data-ashlar-data-store (Local Cache)"]
        Connector["data-ashlar-*-connector (Transport)"]
    end

    subgraph Backend ["Server Backend Gateway"]
        API["REST API / WebSockets / CouchDB Sync Gateway"]
    end

    %% UI Interaction (Storage Layer only)
    Table -- "Queries locally" --> Store
    Table -- "Listens to store changes" --> Store
    Form -- "Dispatches request-create/update" --> Store

    %% Parent-Child Coordination Loop
    Coord -- "Monitors and intercepts events" --> Store
    Coord -- "Reads mapping functions" --> Mapper
    Coord -- "Applies Ingress/Egress data restructuring" --> Coord
    Coord -- "Updates cache / confirms mutations" --> Store
    Coord -- "Triggers fetch / socket sync" --> Connector

    %% Transport Boundary
    Connector <--> API
```

---

## 2. Declarative HTML Setup

All transport-specific connection properties (base URLs, endpoints, and path configs) are kept strictly inside the **Transport child component**, completely removing connectivity configuration from the parent Coordinator.

> [!WARNING]
> **Credential Safety**: Never hardcode credentials, session tokens, or authentication headers inside HTML attributes. Ashlar transport components are designed to use secure, browser-managed HttpOnly session cookies (by implicitly sending `credentials: 'same-origin'`). Alternatively, use a secure Same-Origin backend API Proxy Gateway. See [Security Architecture & Best Practices](security.md) for full context.

### Scenario A: REST API Resource Coordinator
```html
<!-- Parent Coordinator: encapsulates documents domain, no gateway or path attributes -->
<ul id="documents-module" data-ashlar-data-coordinator data-ashlar-data-coordinator-mapper="demo-docs" hidden>

    <!-- Child 1: Storage Layer (IndexedDB Database Cache - pure and blind) -->
    <li id="documents" data-ashlar-data-store
        data-ashlar-data-store-indexes="department,status,updated_at">
    </li>

    <!-- Child 2: Transport Gateway (REST Connector - owns path and base URL) -->
    <li data-ashlar-rest-connector
        data-ashlar-rest-base-url="https://api.livenetworks.com/v1"
        data-ashlar-rest-path="/documents">
    </li>
</ul>
```

### Scenario B: WebSocket Real-Time Coordinator
```html
<ul id="chat-messages-module" data-ashlar-data-coordinator hidden>

    <!-- Child 1: Storage Cache -->
    <li id="chat-messages" data-ashlar-data-store
        data-ashlar-data-store-indexes="timestamp">
    </li>

    <!-- Child 2: Transport Gateway (WebSocket Connector - owns ws URL and channel) -->
    <li data-ashlar-websocket-connector
        data-ashlar-websocket-url="wss://api.livenetworks.com/realtime"
        data-ashlar-websocket-channel="rooms:lobby">
    </li>
</ul>
```

### Scenario C: CouchDB Sync Gateway Coordinator
```html
<ul id="tasks-module" data-ashlar-data-coordinator hidden>

    <!-- Child 1: Storage Cache -->
    <li id="tasks" data-ashlar-data-store
        data-ashlar-data-store-indexes="due_date,priority">
    </li>

    <!-- Child 2: Transport Gateway (CouchDB Sync Connector - owns db details and local sync endpoint) -->
    <li data-ashlar-couchdb-connector
        data-ashlar-couchdb-url="https://couch.livenetworks.com"
        data-ashlar-couchdb-db="tasks">
    </li>
</ul>
```

### Scenario D: REST Coordinator with an offline outbox (optional Child 3)

Add `data-ashlar-api-queue` alongside the store and connector to get persistent,
FIFO-per-chain offline queuing with backoff and auth-pause. When this child
is present the coordinator routes writes through it instead of calling the
connector directly; when it is absent, the coordinator's queue-absent path
(direct connector call) behaves exactly as in Scenarios A-C.

```html
<ul id="documents-module" data-ashlar-data-coordinator data-ashlar-data-coordinator-mapper="documents" hidden>

    <!-- Child 1: Storage Cache -->
    <li id="documents" data-ashlar-data-store
        data-ashlar-data-store-indexes="department,status,updated_at">
    </li>

    <!-- Child 2: Transport Gateway -->
    <li data-ashlar-api-connector
        data-ashlar-api-base-url="/api"
        data-ashlar-api-path="/documents">
    </li>

    <!-- Child 3 (optional): Offline outbox — own IndexedDB, FIFO per chain -->
    <li id="documents-queue" data-ashlar-api-queue></li>
</ul>
```

See [api-queue README](../../components/api-queue/README.md) for the full
attribute, event, and schema reference.

---

## 3. Ingress & Egress Data Restructuring (Secure Mapper)

To support flexibility while maintaining strict security, data restructuring is represented by a JavaScript Ingress/Egress contract registered securely via the compiled **Core Mapper Registry**.

> [!CAUTION]
> **Deprecated Evaluation**: Inline script mappers using `<script data-ashlar-mapper>` are deprecated and disabled. Storing executable logic inside HTML tags violates strict Content Security Policies (CSP) and relies on insecure execution vectors (`new Function` / `eval`) which are vulnerable to XSS credential extraction.

### JS-Registered Domain Mappers (Standard & Secure)
This is the standard secure pattern. Define and compile your mapping logic within your application's compiled modules, registering them globally with the core framework barrel.

```javascript
// js/domain/mappers/documents.js
import { registerDataMapper } from '../../core';

registerDataMapper('documents', {
  // INGRESS: Server Raw -> Local IndexedDB Cache
  ingress(serverRaw) {
    return {
      id: serverRaw.id,
      title: serverRaw.title,
      file_size: serverRaw.file_size_bytes,
      updated_at: Date.parse(serverRaw.updated_at) / 1000,
      author_name: serverRaw.author?.name || 'System'
    };
  },
  // EGRESS: Local IndexedDB Cache -> Server Raw payload
  egress(localDb) {
    return {
      title: localDb.title,
      file_size_bytes: localDb.file_size,
      updated_at: new Date(localDb.updated_at * 1000).toISOString()
    };
  }
});
```

This mapper is then bound cleanly and safely in HTML via a reference attribute:
```html
<ul id="documents-module" data-ashlar-data-coordinator data-ashlar-data-coordinator-mapper="documents" hidden>
    <!-- Child 1: Database Store Cache -->
    <li id="documents" data-ashlar-data-store data-ashlar-data-store-indexes="department,status"></li>

    <!-- Child 2: Transport Connector Gateway -->
    <li data-ashlar-rest-connector data-ashlar-rest-base-url="/api" data-ashlar-rest-path="/documents"></li>
</ul>
```

---

## 4. How the Coordinator Orchestrates the Loop (Illustrative Reference)

*Note: This is an illustrative execution skeleton showing how the Coordinator manages the event loop between the storage and transport child nodes.*

```javascript
// Inside data-coordinator initialization:
function _initCoordinator(self) {
  const storeEl = self.dom.querySelector('[data-ashlar-data-store]');
  const transportEl = self.dom.querySelector('[data-ashlar-rest-connector], [data-ashlar-websocket-connector], [data-ashlar-couchdb-connector], [data-ashlar-api-connector]');
  const queueEl = self.dom.querySelector('[data-ashlar-api-queue]'); // optional Child 3

  if (!storeEl || !transportEl) return;

  // Resolve the mapper (either inline from script or registered external mapper)
  const mapper = _resolveMapper(self);

  // ─── 0. Sync ownership — the coordinator decides WHEN to sync, not the store ───
  // ashlar-data-store:initialized fires once _initStore finishes (cache hit or miss).
  // A module-level singleton also wires one shared 'online'/'offline'/
  // 'visibilitychange' listener set across all coordinator instances, honoring
  // data-ashlar-data-coordinator-stale / -no-autosync (falling back to the store's
  // own data-ashlar-data-store-stale / -no-autosync attributes).
  storeEl.addEventListener('ashlar-data-store:initialized', function(e) {
    if (!e.detail.hasCache) { storeEl.ashlarDataStore.forceSync(); return; }
    if (self._isStale()) storeEl.ashlarDataStore.forceSync();
  });

  // ─── 1. Intercept Delta Sync Triggers ───
  storeEl.addEventListener('ashlar-data-store:request-remote-sync', function(e) {
    const since = e.detail.since;
    
    // Coordinator asks transport to fetch raw delta data
    transportEl.ashlarConnector.fetchDelta(since).then(function(rawResponse) {
      // Apply INGRESS transformation on server raw data
      const normalizedData = rawResponse.data.map(r => mapper.ingress(r));
      const normalizedDeleted = (rawResponse.deleted || []);

      // Coordinator feeds clean data back to store's database cache
      storeEl.ashlarStore.applySync(normalizedData, normalizedDeleted, rawResponse.synced_at);
    });
  });

  // ─── 2. Intercept Optimistic Mutations (Write Egress) — queue routing ───
  storeEl.addEventListener('ashlar-data-store:created', function(e) {
    const localRecord = e.detail.record;
    const serverPayload = mapper.egress(localRecord); // Apply EGRESS before sending

    if (!queueEl) {
      // Queue-absent path (unchanged): call the connector directly.
      transportEl.ashlarConnector.create(serverPayload)
        .then(function(serverRawResponse) {
          const confirmedLocalRecord = mapper.ingress(serverRawResponse);
          storeEl.ashlarStore.confirmMutation(e.detail.tempId, confirmedLocalRecord, 'create');
        })
        .catch(function(err) {
          storeEl.ashlarStore.revertMutation(e.detail.tempId, 'create', err);
        });
      return;
    }

    // Queue-present path: enqueue instead of hitting the connector immediately.
    queueEl.dispatchEvent(new CustomEvent('ashlar-api-queue:request-enqueue', {
      detail: {
        chainKey: e.detail.tempId, op: 'create', targetId: null,
        payload: serverPayload, expectedVersion: null,
        meta: { tempId: e.detail.tempId }
      }
    }));
  });

  // ─── 3. Transport executor — the queue commands the coordinator to send ───
  queueEl && queueEl.addEventListener('ashlar-api-queue:send', function(e) {
    const { entryId, chainKey, op, targetId, payload, meta } = e.detail;
    // Map op -> connector method, same egress/ingress flow as the direct path.
    transportEl.ashlarConnector.create(payload) // op-specific dispatch in real code
      .then(function(serverRawResponse) {
        const record = mapper.ingress(serverRawResponse);
        // Real coordinator dispatches a correlated request-update and waits
        // for ashlar-data-store:updated before advancing the chain.
        queueEl.dispatchEvent(new CustomEvent('ashlar-api-queue:resolve-create', {
          detail: { entryId, oldKey: meta.tempId, newId: record.id }
        }));
      })
      .catch(function(err) {
        if (err.status === 401 || err.status === 419) {
          queueEl.dispatchEvent(new CustomEvent('ashlar-api-queue:nack', { detail: { entryId, reason: 'auth' } }));
        } else if (err.status >= 500 || !err.status) {
          queueEl.dispatchEvent(new CustomEvent('ashlar-api-queue:nack', { detail: { entryId, reason: 'retry' } }));
        } else {
          queueEl.dispatchEvent(new CustomEvent('ashlar-api-queue:nack', { detail: { entryId, reason: 'drop' } }));
        }
      });
  });
}

function _resolveMapper(self) {
  // 1. Scan for deprecated/insecure inline script mapper
  const inlineScript = self.dom.querySelector('script[data-ashlar-mapper]');
  if (inlineScript) {
    console.error('[data-coordinator] Security Error: Inline script mappers using <script data-ashlar-mapper> are deprecated and disabled due to XSS vulnerability risks (unsafe-eval). Please register your mappers securely via window.Ashlar.registerDataMapper() instead.');
  }

  // 2. Resolve to registered external mapper
  const mapperName = self.dom.getAttribute('data-ashlar-data-coordinator-mapper') || self.dom.id;
  if (mapperName) {
    return window.Ashlar.getDataMapper(mapperName);
  }

  // 3. Ultimate safe fallback: no-op mapper
  return { ingress: r => r, egress: r => r };
}
```
