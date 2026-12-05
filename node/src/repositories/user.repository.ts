export interface UserRecord {
  id: number;
  name: string;
  usercode: string;
  email: string;
  passwordHash: string;
}

//mock for testing
const users: UserRecord[] = [
  {
    id: 1,
    name: "Sherlock Holmes",
    usercode: "SH001",
    email: "sherlock@email.com",
    passwordHash: "$2b$10$GuGSdOCY0I4r84SEihw7quUsw.jz2lZuvSS9kBL5KEsDPFCMbkGQi",
  },
];


export const userRepository = {
  async findByEmail(email: string): Promise<UserRecord | undefined> {
    return users.find((u) => u.email === email.toLowerCase());
  },
};