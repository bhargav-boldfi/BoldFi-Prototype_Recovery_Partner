# BoldFi — Recovery Partner Portal Blueprint

**Portal identity:** Recovery Partner / Collections & Enforcement Operations Portal  
**Dev server port:** `8447` (`pnpm dev`)  
**Design baseline:** Mirrored from `@boldfi/originator` (React 19, Vite 8, Tailwind CSS v4, shadcn/ui, Framer Motion, Lucide Icons, Recharts, Sonner)

## 1. Functional Architecture

```mermaid
flowchart TB
  subgraph Portal["Recovery Partner Portal (32 Modules · Web & Field Mobile)"]
    A["Partner & Mandate Management (01–07)"]
    B["Case Management & Investigation (08–13)"]
    C["Collections & Enforcement (14–18)"]
    D["Liquidation Operations (19–23)"]
    E["Proceeds & Settlement (24–26)"]
    F["Compliance, SLA & Audit (27–29)"]
    G["Admin & Intelligence (30–32)"]
  end

  subgraph Services["BoldFi Platform Services"]
    S1["Identity & TSAS"]
    S2["DRR Authoritative Ledger"]
    S3["LRMS"]
    S4["EaaS"]
    S5["Risk Engine"]
    S6["Marketplace"]
    S7["Treasury Governance"]
    S8["Settlement"]
  end

  Portal --> Services
```

## 2. End-to-End Recovery Partner Lifecycle

```mermaid
flowchart LR
  L1["1. Partner Onboarding"] --> L2["2. Mandate Acceptance"]
  L2 --> L3["3. Case Intake & Investigation"]
  L3 --> L4["4. Assessment & Planning"]
  L4 --> L5["5. Recovery Execution"]
  L5 --> L6["6. Liquidation & Distressed Recovery"]
  L6 --> L7["7. Proceeds & Settlement"]
  L7 --> L8["8. Performance & Case Closure"]
```

## 3. Navigation Groups (A–H) & 32 Modules

| Group | Modules |
| --- | --- |
| **A. Partner Workspace** | 01 Dashboard & Overview; 02 Organization & Business Profile; 03 Partner Onboarding & Verification; 04 User & Workforce Management |
| **B. Partner Capabilities & Mandates** | 05 Recovery Capabilities & Service Catalogue; 06 Geographic Coverage & Jurisdiction; 07 Recovery Mandates & Agreements |
| **C. Recovery Case Operations** | 08 Recovery Case Management; 09 Receivable & DRR Workspace; 10 Documents & Evidence Management; 11 Debtor Investigation & Intelligence; 12 Recovery Assessment & Case Evaluation; 13 Recovery Strategy & Planning |
| **D. Collections & Enforcement** | 14 Debtor Engagement & Communication; 15 Collections & Payment Follow-up; 16 Field Recovery Operations; 17 Legal Recovery & Enforcement; 18 Recovery Negotiations & Settlements |
| **E. Liquidation & Asset Recovery** | 19 Recovery Liquidation Requests; 20 Liquidation Marketplace & Opportunities; 21 Recovery Bidding & Auction Participation; 22 Buyback Buffer & Buffer Operations; 23 Recovery Execution & Transfer Operations |
| **F. Financial Operations** | 24 Recovery Proceeds & Collections Accounting; 25 Settlement & Financial Reconciliation; 26 Fees, Commissions & Expenses |
| **G. Risk, Compliance & Performance** | 27 Case Performance & SLA Management; 28 Compliance, Conduct & Audit; 29 Disputes, Complaints & Exceptions |
| **H. Administration & Intelligence** | 30 Notifications & Communication Centre; 31 Reports, Analytics & Insights; 32 API, Configuration & Support |

## 4. Critical Architectural Boundaries

1. **Case ownership** — Partners access only cases assigned to their organization and authorised personnel.
2. **Mandate authority** — Every recovery action must remain within the approved mandate and jurisdictional scope.
3. **Legal enforcement** — Partners cannot independently alter legal rights, ownership records or enforcement authority.
4. **DRR integrity** — Partners submit evidence and operational updates, but cannot rewrite the authoritative DRR.
5. **Proceeds control** — Declarations & evidence submitted by partner; reconciliation and financial approval controlled by BoldFi/settlement authorities.
6. **Liquidation participation** — Bidding permissions must be separately authorised from a recovery mandate.
7. **Buyback buffer** — Allocation, treasury reserves and replenishment remain under BoldFi treasury governance.
8. **Auditability** — Every material action, submission, interaction, approval, and declaration is attributable to an authorised user.

## 5. Next Specification Step

Expand Modules 01–32 with complete submodule forms, field schemas, validations, API endpoints, state machines, and production backend integrations.
