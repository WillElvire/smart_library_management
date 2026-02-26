# Library Management System — Object-Oriented Analysis (OOA)

This document describes the **analysis and modeling** of a simplified Library Management System: requirement analysis, system architecture, OOA (classes, diagrams), and data/functional/behavioral models, with abstraction-to-implementation notes.

---

## 1. Requirement Analysis

### 1.1 Actors

| Actor        | Description |
|-------------|-------------|
| **Librarian** | Staff who manage catalog, issue/return books, and handle members. |
| **Member**    | End user (e.g. Student, Teacher) who searches, borrows, and returns books. |
| **System**    | Automated actor (e.g. overdue notifications, reporting). |

### 1.2 Key Use Cases

| ID   | Use Case            | Actor(s)   | Brief description |
|------|---------------------|------------|--------------------|
| UC1  | Search book         | Member     | Search by title, author, or ID. |
| UC2  | Issue book          | Librarian  | Record a loan (member + book); enforce limits and availability. |
| UC3  | Return book         | Librarian  | Record return; update book status. |
| UC4  | View borrowed books | Member     | List books currently borrowed by the member. |
| UC5  | Add/remove book     | Librarian  | Add new book to catalog; optionally mark as removed. |
| UC6  | Register member     | Librarian  | Add new member (e.g. Student/Teacher). |
| UC7  | Notify overdue      | System     | Detect overdue loans and notify the member. |

---

## 2. System Architecture Design

### 2.1 Major Components

| Layer / Component   | Responsibility |
|---------------------|----------------|
| **Presentation (UI)** | Screens for search, issue, return, member/books management; displays results and messages. |
| **Application / Business logic** | Orchestrates use cases: issue, return, search, member registration; enforces rules (limits, availability). |
| **Domain**          | Core entities and rules: Book, Member (User), BorrowTransaction; state and business invariants. |
| **Data access**     | Persistence of books, members, and transactions (e.g. repositories or data services). |

### 2.2 High-Level Architectural Diagram

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer (UI)"]
        UI[Web / Desktop UI]
    end

    subgraph Application["Application / Business Logic"]
        IssueReturn[Issue & Return Service]
        Search[Search Service]
        MemberMgmt[Member Management]
        Notify[Notification Service]
    end

    subgraph Domain["Domain Layer"]
        Book[Book]
        Member[Member / User]
        Transaction[BorrowTransaction]
    end

    subgraph DataAccess["Data Access Layer"]
        BookRepo[Book Repository]
        MemberRepo[Member Repository]
        TxRepo[Transaction Repository]
    end

    UI --> IssueReturn
    UI --> Search
    UI --> MemberMgmt
    IssueReturn --> Book
    IssueReturn --> Member
    IssueReturn --> Transaction
    Search --> BookRepo
    MemberMgmt --> MemberRepo
    IssueReturn --> TxRepo
    Notify --> Member
    Notify --> TxRepo
```

---

## 3. Object-Oriented Analysis (OOA)

### 3.1 Classes: Attributes and Methods

#### Book

| Attribute   | Type     | Description |
|------------|----------|-------------|
| id         | string   | Unique identifier. |
| title      | string   | Book title. |
| author     | string   | Author name. |
| status     | enum     | e.g. Available, Issued, Reserved (simplified here as available/borrowed). |

| Method     | Return  | Description |
|------------|---------|-------------|
| isAvailable() | boolean | True if not currently issued. |

#### Member (abstract User)

| Attribute   | Type     | Description |
|------------|----------|-------------|
| id         | string   | Unique identifier. |
| name       | string   | Full name. |

| Method           | Return  | Description |
|------------------|---------|-------------|
| getMaxBorrowLimit() | int   | Max books that can be borrowed (abstract; varies by subtype). |
| canBorrow(count) | boolean | True if count < getMaxBorrowLimit(). |
| notify(message)  | void   | Receive a notification (e.g. overdue). |

#### Student (extends Member)

- Implements `getMaxBorrowLimit()` → e.g. 3.

#### Teacher (extends Member)

- Implements `getMaxBorrowLimit()` → e.g. 5.

#### BorrowTransaction

| Attribute   | Type     | Description |
|------------|----------|-------------|
| id         | string   | Unique transaction id. |
| member     | Member   | Borrower. |
| book       | Book     | Book borrowed. |
| borrowedAt | Date    | When issued. |
| dueDate    | Date    | When due. |
| returnedAt | Date?   | When returned (null if not yet returned). |

| Method        | Return  | Description |
|---------------|---------|-------------|
| isReturned()  | boolean | True if returnedAt is set. |
| isOverdue(now)| boolean | True if not returned and now > dueDate. |
| markReturned()| void    | Set returnedAt. |

#### LibrarySystem (facade / application service)

| Method            | Description |
|-------------------|-------------|
| addBook(book)     | Register a book. |
| addMember(member) | Register a member. |
| searchBooks(...)  | Search by title/author/id. |
| issueBook(memberId, bookId) | Create borrow transaction; update book status. |
| returnBook(bookId)| Complete transaction; set book available. |
| getBorrowedBooks(memberId) | List active loans for member. |
| checkOverdues()   | Find overdue loans and trigger notifications. |

### 3.2 Class Diagram

```mermaid
classDiagram
    class Book {
        +string id
        +string title
        +string author
        -boolean isBorrowed
        +isAvailable() boolean
    }

    class Member {
        <<abstract>>
        +string id
        +string name
        +getMaxBorrowLimit() int
        +canBorrow(count) boolean
        +notify(message) void
    }

    class Student {
        +getMaxBorrowLimit() int
    }

    class Teacher {
        +getMaxBorrowLimit() int
    }

    class BorrowTransaction {
        +string id
        +Member member
        +Book book
        +Date borrowedAt
        +Date dueDate
        +Date returnedAt
        +isReturned() boolean
        +isOverdue(now) boolean
        +markReturned() void
    }

    class LibrarySystem {
        -Map books
        -Map members
        -Map transactions
        +addBook(book) void
        +addMember(member) void
        +searchBooks(criteria) List
        +issueBook(memberId, bookId) BorrowTransaction
        +returnBook(bookId) void
        +getBorrowedBooks(memberId) List
        +checkOverdues() void
    }

    Member <|-- Student
    Member <|-- Teacher
    BorrowTransaction --> Member : borrower
    BorrowTransaction --> Book : borrowed
    LibrarySystem --> Book : manages
    LibrarySystem --> Member : manages
    LibrarySystem --> BorrowTransaction : manages
```

### 3.3 Use Case Diagram (two use cases)

```mermaid
flowchart LR
    subgraph Actors
        L[Librarian]
        M[Member]
    end

    subgraph UseCases
        UC2[Issue book]
        UC3[Return book]
        UC1[Search book]
    end

    L --> UC2
    L --> UC3
    M --> UC1
```

Use case relationships (text):

- **Issue book (UC2):** Librarian selects member and book; system checks member limit and book availability; creates BorrowTransaction; updates Book status to Issued.
- **Return book (UC3):** Librarian identifies book (or transaction); system marks transaction returned; updates Book status to Available.
- **Search book (UC1):** Member enters criteria; system queries books and returns matching list.

### 3.4 Sequence Diagram — Issue Book (UC2)

```mermaid
sequenceDiagram
    participant L as Librarian
    participant UI as UI
    participant Lib as LibrarySystem
    participant Book
    participant Member
    participant Tx as BorrowTransaction

    L->>UI: Issue book(memberId, bookId)
    UI->>Lib: issueBook(memberId, bookId)
    Lib->>Lib: getUser(memberId)
    Lib->>Member: canBorrow(currentCount)
    Member-->>Lib: true/false
    Lib->>Lib: getBook(bookId)
    Lib->>Book: isAvailable()
    Book-->>Lib: true/false
    Lib->>Tx: new BorrowTransaction(...)
    Lib->>Book: set borrowed
    Lib->>Lib: store transaction
    Lib-->>UI: BorrowTransaction
    UI-->>L: Success / Error
```

### 3.5 Sequence Diagram — Return Book (UC3)

```mermaid
sequenceDiagram
    participant L as Librarian
    participant UI as UI
    participant Lib as LibrarySystem
    participant Tx as BorrowTransaction
    participant Book

    L->>UI: Return book(bookId)
    UI->>Lib: returnBook(bookId)
    Lib->>Lib: find active transaction(bookId)
    Lib->>Tx: markReturned()
    Lib->>Book: set available
    Lib-->>UI: success
    UI-->>L: Confirmation
```

### 3.6 State Diagram — Book

```mermaid
stateDiagram-v2
    [*] --> Available : book added to catalog
    Available --> Issued : issue book (create transaction)
    Issued --> Available : return book (mark transaction returned)
    Issued --> Overdue : due date passed (logical state; book still Issued until return)
    Overdue --> Available : return book
```

Note: "Overdue" is a derived state (transaction.dueDate < now and not returned); the physical state of the book remains "Issued" until return.

---

## 4. Data, Functional, and Behavioral Modeling

### 4.1 Data Model (structure)

- **Book:** id (PK), title, author, status (or isBorrowed).
- **Member:** id (PK), name, type (Student/Teacher).
- **BorrowTransaction:** id (PK), memberId (FK), bookId (FK), borrowedAt, dueDate, returnedAt (nullable).

Relationships:

- A Member has many BorrowTransactions (one per active loan).
- A Book has at most one active BorrowTransaction at a time.
- BorrowTransaction references one Member and one Book.

### 4.2 Functional Model (what the system does)

- **Book management:** Add book, update availability on issue/return.
- **Member management:** Register member (Student/Teacher), query members.
- **Borrowing:** Issue (create transaction, decrement availability, enforce limit), Return (close transaction, set book available).
- **Search:** Query books by title, author, or id.
- **Notifications:** Periodic check for overdue transactions; for each, invoke notify(member, book).

### 4.3 Behavioral Model (over time)

- **Book:** Lifecycle as in State Diagram (Available ↔ Issued; Overdue as derived).
- **Transaction:** Created on issue → active until return (returnedAt set).
- **Member:** Receives notifications when a loan becomes overdue (observer-style).
- **System:** Responds to user actions (issue, return, search) and scheduled overdue checks.

---

## 5. Abstraction to Implementation

### 5.1 Book (pseudocode / snippet)

```text
CLASS Book
  ATTRIBUTES
    id: string
    title: string
    author: string
    isBorrowed: boolean = false

  METHOD isAvailable() RETURN not isBorrowed
  METHOD setBorrowed(flag: boolean) SET isBorrowed = flag
END CLASS
```

TypeScript equivalent (matches existing implementation):

```typescript
export class Book {
  public isBorrowed = false;
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly author: string,
  ) {}
}
```

### 5.2 Member / User (abstract + inheritance)

```text
ABSTRACT CLASS Member
  ATTRIBUTES id: string, name: string
  ABSTRACT METHOD getMaxBorrowLimit(): int
  METHOD canBorrow(currentCount: int) RETURN currentCount < getMaxBorrowLimit()
END CLASS

CLASS Student EXTENDS Member
  METHOD getMaxBorrowLimit() RETURN 3
END CLASS

CLASS Teacher EXTENDS Member
  METHOD getMaxBorrowLimit() RETURN 5
END CLASS
```

### 5.3 BorrowTransaction

```text
CLASS BorrowTransaction
  ATTRIBUTES id, member: Member, book: Book, borrowedAt: Date, dueDate: Date, returnedAt: Date?
  METHOD isReturned() RETURN returnedAt != null
  METHOD isOverdue(now: Date) RETURN not isReturned() AND now > dueDate
  METHOD markReturned() SET returnedAt = now
END CLASS
```

### 5.4 LibrarySystem (facade / singleton)

```text
SINGLETON CLASS LibrarySystem
  PRIVATE ATTRIBUTES books: Map, members: Map, transactions: Map
  METHOD getInstance() RETURN single instance
  METHOD issueBook(memberId, bookId):
    IF member not found OR book not found OR book not available OR not member.canBorrow(current)
      THROW error
    CREATE transaction, ADD to transactions, SET book.isBorrowed = true
    RETURN transaction
  METHOD returnBook(bookId): FIND active transaction for bookId, markReturned(), SET book.isBorrowed = false
END CLASS
```

---

## 6. Summary

| Deliverable           | Description |
|----------------------|-------------|
| Requirement analysis | Actors (Librarian, Member, System); 7 use cases. |
| Architecture         | UI, Application, Domain, Data Access; high-level diagram. |
| OOA                  | Classes (Book, Member/Student/Teacher, BorrowTransaction, LibrarySystem) with attributes/methods. |
| Class diagram        | Mermaid class diagram. |
| Use case diagram     | Issue book, Return book, Search book with actors. |
| Sequence diagrams    | Issue book (UC2), Return book (UC3). |
| State diagram        | Book: Available ↔ Issued; Overdue as derived. |
| Data/functional/behavioral | Data model, main functions, lifecycle behavior. |
| Implementation notes | Pseudocode and TypeScript snippets for Book, Member, Transaction, LibrarySystem. |


