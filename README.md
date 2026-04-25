# Signal Nest Chatroom

Signal Nest Chatroom is a Firebase web chatroom app built as a single-page Vue 3 application with real Firebase Authentication, Firestore, Storage, and Hosting support.

The app includes:

- Email sign up
- Email sign in
- Google sign in
- Editable user profile with image upload
- Direct messages
- Group chatrooms with member invites
- Real-time message sync
- Full room history loading
- Message edit and unsend
- Image sending and unsend
- Global message search
- Browser unread notifications
- Block user logic for DM and group chat
- GIF sending with GIPHY search
- Emoji reactions with add and remove
- Reply preview, scroll-to-original, and highlight
- Custom sticker drawing canvas with multiple colors and brush sizes
- AI assistant posting to the room by OpenAI or Gemini API

## Tech Stack

- Vue 3 from CDN modules
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase Hosting
- Plain HTML, CSS, and JavaScript modules

## Project Structure

- `index.html`: app entry page
- `styles.css`: responsive UI and animation styles
- `src/config.js`: Firebase web config
- `src/main.js`: application logic and UI
- `firestore.rules`: Firestore security rules
- `firestore.indexes.json`: Firestore indexes
- `storage.rules`: Firebase Storage security rules
- `firebase.json`: Hosting and Firebase config
- `AI_reference.pdf`: AI usage report required by the spec

## Local Setup Step By Step

1. Create a Firebase project in the Firebase Console.
2. Add a Web App inside that Firebase project.
3. Copy the Firebase web config values into `src/config.js`.
4. In Firebase Authentication, enable:
   - Email/Password
   - Google
5. Create a Cloud Firestore database in production mode or test mode, then immediately deploy the included rules.
6. Create a Firebase Storage bucket.
7. Open a terminal in this project folder.
8. Run `firebase login`.
9. Run `firebase use --add` and select your Firebase project.
10. Run `firebase deploy --only firestore:rules`.
11. Run `firebase deploy --only firestore:indexes`.
12. Run `firebase deploy --only storage`.
13. Run `firebase serve --only hosting`.
14. Open the local hosting URL shown by Firebase in Chrome.

## Hosting Deployment

1. Confirm `src/config.js` uses your real Firebase project values.
2. Run `firebase deploy --only hosting`.
3. Open the Hosting URL returned by Firebase.
4. Verify the site works with live Firebase Auth, Firestore, and Storage.

## How To Operate The Website

### Authentication

1. Open the app.
2. Use the auth panel on the landing page.
3. Choose `Sign up` to create an account with email and password.
4. Choose `Sign in` to log in with email and password.
5. Use `Continue with Google` to sign in through Google.

### Profile

1. After sign-in, click `Edit profile` in the left sidebar.
2. Save:
   - Profile picture
   - Username
   - Email
   - Phone number
   - Address
3. The chat UI shows the member name, email, or profile image in rooms and messages.
4. The editable email field is a saved profile field for display in chatrooms. It does not change the Firebase Auth login email.

### Create A Direct Message

1. Go to `Member directory`.
2. Click `Open DM` on any registered member.
3. The DM opens immediately and remains in `Your chatrooms`.

### Create A Group Chat

1. Click `New group`.
2. Enter a group name.
3. Add one or more members.
4. Click `Create group`.

### Invite Members To An Existing Group

1. Open a group room.
2. Click `Invite members` in the room header.
3. Search for a member.
4. Click `Invite`.

### Send Messages

1. Open a room.
2. Type in the message box.
3. Press `Send message` or `Ctrl+Enter`.

### Edit And Unsend Messages

1. For your own text messages, click `Edit`.
2. Update the text and click `Save edit`.
3. For your own messages or images or stickers, click `Unsend`.

### Search Messages

1. Click `Search all messages` in the sidebar to search across every accessible room.
2. Use the room header search box to filter messages inside the current room only.

### Send Images

1. Open a room.
2. Click `Send image`.
3. Choose an image file.
4. The image is uploaded to Firebase Storage and posted into the room.

### Send GIFs

1. Create a GIPHY API key from the GIPHY developer dashboard.
2. Open `Integrations` and save the GIPHY API key, or enter it directly in the GIF modal.
3. Open a room.
4. Click `Send GIF`.
5. Search or leave the query blank for trending GIFs.
6. Click a result to send it into the room.
7. GIF results and sending UI show `Powered by GIPHY` attribution.

### Reply To A Message

1. Click `Reply` on any visible message.
2. The reply preview appears above the input while you type.
3. Send the reply.
4. Click the reply preview inside the posted message to scroll to and highlight the original message.

### Emoji Reactions

1. Click any emoji reaction button under a message.
2. Click the same emoji again to remove your reaction.
3. Reaction counts aggregate across users on the same message.

### Block User

1. In `Member directory`, click `Block` on a member.
2. Direct messages with that member become read-only and show a warning.
3. In group chats, messages between blocked pairs are hidden mutually from each affected viewer.
4. Click `Unblock` to restore direct messaging and group visibility.

### Browser Notifications

1. Click `Enable notifications`.
2. Allow Chrome notifications.
3. Notifications appear only for unread messages, not for messages already being viewed in the active room.

### AI Chatbot

1. Click `Integrations`.
2. Choose `OpenAI` or `Gemini`.
3. Enter your API key and model.
4. Save the settings.
5. Type a prompt in the composer.
6. Click `Ask AI in room`.

### Custom Sticker Drawing

1. Open a room.
2. Click `Draw sticker`.
3. Choose a color.
4. Choose a brush size.
5. Draw directly on the canvas that replaces the composer.
6. Click `Send sticker`.
7. The sticker is stored in Firebase Storage and posted as an image that preserves its drawing position on the canvas.
8. Stickers cannot be edited after sending.
9. Stickers can be unsent by the sender.

## Multi-User Verification Suggestions

Use two different browsers or one normal window plus one incognito window.

Verify the following:

1. Sign in with two different accounts.
2. Create a DM and send messages both ways.
3. Create a group and invite another member.
4. Confirm full history loads when reopening the room.
5. Edit and unsend only your own messages.
6. React to the same message from multiple accounts.
7. Reply to a message and click the reply preview.
8. Block one member and confirm DM sending is disabled.
9. In a shared group, confirm blocked users no longer see each other's messages.
10. Draw and send a custom sticker, then unsend it.

## Security Notes

- Firestore rules require authentication.
- Profile documents are self-owned.
- Room reads require membership.
- Message creation requires room membership.
- Message edit and unsend require sender ownership.
- Reaction updates are allowed for room members.
- Profile images and room media are stored in Firebase Storage under user-owned paths.

## Important TA Notes

- The main page file is `index.html`.
- All major features are visible in the UI. Nothing important is console-only.
- The app is responsive and keeps core controls reachable on smaller screens through the mobile sidebar toggle.
- Browser notifications require user permission.
- AI chat requires a valid external API key.
