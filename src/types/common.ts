export type TJwtPayload = {
  id: number;
  role: TRole;
};
export type TRole = "attendee" | "organizer";
