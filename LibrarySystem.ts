import { Book } from "./Book";
import { BorrowTransaction } from "./BorrowTransaction";
import { NotificationService } from "./NotificationService";
import { User } from "./User";

// Singleton Pattern: only one LibrarySystem instance for the app.
export class LibrarySystem {
  private static instance: LibrarySystem | null = null;

  private users = new Map<string, User>();
  private books = new Map<string, Book>();
  private transactions = new Map<string, BorrowTransaction>();
  private notificationService = new NotificationService();

  private constructor() {}

  static getInstance(): LibrarySystem {
    if (!LibrarySystem.instance) {
      LibrarySystem.instance = new LibrarySystem();
    }
    return LibrarySystem.instance;
  }

  // User management
  addUser(user: User): void {
    this.users.set(user.id, user);
    this.notificationService.register(user);
  }

  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  // Book management
  addBook(book: Book): void {
    this.books.set(book.id, book);
  }

  getBook(id: string): Book | undefined {
    return this.books.get(id);
  }

  // Borrowing system
  borrowBook(userId: string, bookId: string): BorrowTransaction {
    const user = this.users.get(userId);
    const book = this.books.get(bookId);

    if (!user) {
      throw new Error(`User ${userId} not found`);
    }
    if (!book) {
      throw new Error(`Book ${bookId} not found`);
    }
    if (book.isBorrowed) {
      throw new Error(`Book "${book.title}" is already borrowed`);
    }

    const currentBorrowed = this.getBorrowedBooks(userId).length;
    if (!user.canBorrow(currentBorrowed)) {
      throw new Error(
        `User ${user.name} has reached the borrow limit of ${user.getMaxBorrowLimit()}`,
      );
    }

    book.isBorrowed = true;
    const txId = `${userId}-${bookId}-${Date.now()}`;
    const tx = new BorrowTransaction(txId, user, book);
    this.transactions.set(txId, tx);
    return tx;
  }

  returnBook(bookId: string): void {
    const tx = Array.from(this.transactions.values()).find(
      (t) => t.book.id === bookId && !t.isReturned(),
    );
    if (!tx) {
      throw new Error(`No active transaction found for book ${bookId}`);
    }

    tx.markReturned();
    tx.book.isBorrowed = false;
  }

  getBorrowedBooks(userId: string): BorrowTransaction[] {
    return Array.from(this.transactions.values()).filter(
      (t) => t.user.id === userId && !t.isReturned(),
    );
  }

  // Overdue check + Observer-style notifications
  checkOverdues(now: Date = new Date()): void {
    for (const tx of this.transactions.values()) {
      if (tx.isOverdue(now)) {
        this.notificationService.notifyOverdue(tx.user, tx.book);
      }
    }
  }
}

