import { Book } from "./Book";
import { User } from "./User";

// Simple Observer-style notification service.
export class NotificationService {
  private observers = new Set<User>();

  register(user: User): void {
    this.observers.add(user);
  }

  unregister(user: User): void {
    this.observers.delete(user);
  }

  notifyOverdue(user: User, book: Book): void {
    if (this.observers.has(user)) {
      user.notify(`Book "${book.title}" is overdue.`);
    }
  }
}

