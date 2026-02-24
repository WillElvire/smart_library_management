import { Book } from "./Book";
import { User } from "./User";

export class BorrowTransaction {
  public returnedAt: Date | null = null;
  public readonly borrowedAt: Date;
  public readonly dueDate: Date;

  constructor(
    public readonly id: string,
    public readonly user: User,
    public readonly book: Book,
    loanDays = 7,
  ) {
    this.borrowedAt = new Date();
    this.dueDate = new Date(this.borrowedAt.getTime());
    this.dueDate.setDate(this.dueDate.getDate() + loanDays);
  }

  markReturned(date: Date = new Date()): void {
    this.returnedAt = date;
  }

  isReturned(): boolean {
    return this.returnedAt !== null;
  }

  isOverdue(now: Date = new Date()): boolean {
    return !this.isReturned() && now > this.dueDate;
  }
}

