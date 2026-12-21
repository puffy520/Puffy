// Firebase settings for the friends feature (js/friends.js).
// Firebase console → Project settings → General → Your apps → Web app → SDK setup and configuration.
// Only apiKey and projectId are needed. They are meant to be public (they are in every Firebase web page);
// what keeps the data safe is firestore.rules, which must be published in the Firebase console.
// Leave it as null and the game still works; the Friends button then says friends are not switched on yet.
window.PUFFY_FIREBASE = { apiKey: 'AIzaSyDrtGSH2FLc8ndJUqW0mfa_i0rb2RAE47A', projectId: 'puffy-59e1f' };
// Example:
// window.PUFFY_FIREBASE = { apiKey: 'AIza...', projectId: 'puffy-12345' };
