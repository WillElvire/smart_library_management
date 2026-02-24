export class Book {
  public isBorrowed = false;

  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly author: string,
  ) {}
}

