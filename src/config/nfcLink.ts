export interface INfcLink {
  id: string;
  // The account the tag is assigned to, or null if unassigned
  accountId: string | null;
  // Null if the tag is unassigned, or if its account no longer exists
  email: string | null;
}

export default INfcLink;
