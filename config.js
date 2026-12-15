// ---------------------------------------------------------------
// OKEBA site settings. Edit the values here; no other file needs
// to change for songs, social links or the mailing list.
// ---------------------------------------------------------------
window.OKEBA_CONFIG = {
  // Song for the play button. Drop an .mp3 into the /audio folder
  // and put its file name here.
  song: {
    src: "audio/featured.mp3",
    title: "Featured track",
  },

  // Social links. Leave one as "" to hide that icon.
  // (While these are all "", placeholder icons show so you can see the layout.)
  socials: {
    instagram: "https://www.instagram.com/okebagram",
    linktree: "https://linktr.ee/okebamusic",
    spotify: "",
    bandcamp: "",
    youtube: "",
  },

  // Mailing list. Paste the form "action" URL from your email provider
  // (Mailchimp, Buttondown, Kit, etc.). Until it's set, the form says
  // the list is opening soon and does not collect anything.
  signup: {
    action: "",
    emailField: "email",
  },
};
