export type WishStatus = "pending" | "approved" | "rejected";

export type Wish = {
  id: string;
  guest_name: string;
  relation: string | null;
  message: string;
  status: WishStatus;
  created_at: string;
};

export type WishActionState = {
  status: "idle" | "success" | "error";
  message: string;
};
