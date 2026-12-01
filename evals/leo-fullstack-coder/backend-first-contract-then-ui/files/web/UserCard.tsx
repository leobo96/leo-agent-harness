import { getUser } from "../api/user";
export const UserCard = () => <p>{getUser().name}</p>;
