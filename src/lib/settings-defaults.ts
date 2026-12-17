export type StoreSettings = {
  storeName: string;
  email: string;
  whatsappNumber: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  pickupAddress: string;
  deliveryFee: number;
  deliveryCoverage: string;
  announcement: string;
  announcementEnabled: boolean;
};

/** Initial values written to the database the first time settings are read. Editable in /admin/settings. */
export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Eunik's Hub💫",
  email: "euniceabuhh@gmail.com",
  whatsappNumber: "08075514736",
  bankName: "OPay",
  accountName: "Eunice Kasuwa Abuh",
  accountNumber: "",
  pickupAddress: "",
  deliveryFee: 2000,
  deliveryCoverage: "Makurdi",
  announcement: "",
  announcementEnabled: false,
};
