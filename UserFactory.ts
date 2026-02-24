import { Student, Teacher, User } from "./User";

export type UserType = "student" | "teacher";

// Factory Pattern: centralizes creation of different user subtypes.
export class UserFactory {
  static createUser(type: UserType, id: string, name: string): User {
    switch (type) {
      case "student":
        return new Student(id, name);
      case "teacher":
        return new Teacher(id, name);
      default:
        throw new Error(`Unknown user type: ${type}`);
    }
  }
}

