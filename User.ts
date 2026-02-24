export abstract class User {
  constructor(
    public readonly id: string,
    public readonly name: string,
  ) {}

  // Notifications collected here to simulate Observer pattern.
  private notifications: string[] = [];

  abstract getMaxBorrowLimit(): number;

  canBorrow(currentBorrowedCount: number): boolean {
    return currentBorrowedCount < this.getMaxBorrowLimit();
  }

  notify(message: string): void {
    this.notifications.push(message);
  }

  getNotifications(): string[] {
    return [...this.notifications];
  }
}

export class Student extends User {
  getMaxBorrowLimit(): number {
    return 3;
  }
}

export class Teacher extends User {
  getMaxBorrowLimit(): number {
    return 5;
  }
}

