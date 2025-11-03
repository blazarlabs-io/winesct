/**
 * Migration script to add ownerUserId to existing wines
 * Run this once to update all existing wines with ownerUserId
 *
 * Usage: node scripts/migrate-wines-ownerUserId.js
 */

// This script should be run from the Firebase Admin SDK context
// For now, it's a template - you'll need to run it in your Firebase console or via Admin SDK

console.log(`
To migrate existing wines with ownerUserId:

1. Go to Firebase Console -> Firestore Database
2. Navigate to the 'wines' collection
3. For each wine document:
   - Open the document
   - Find the 'wineryId' field
   - Go to the 'wineries' collection and find the winery with that ID
   - Copy the 'userId' from that winery
   - Add a new field 'ownerUserId' with that userId value
   - Save the document

Alternatively, you can use this Firebase Admin SDK script:

const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

async function migrateWines() {
  const winesSnapshot = await db.collection('wines').get();
  const batch = db.batch();
  let count = 0;

  for (const wineDoc of winesSnapshot.docs) {
    const wine = wineDoc.data();
    if (!wine.ownerUserId && wine.wineryId) {
      const wineryDoc = await db.collection('wineries').doc(wine.wineryId).get();
      if (wineryDoc.exists) {
        const winery = wineryDoc.data();
        batch.update(wineDoc.ref, { ownerUserId: winery.userId });
        count++;
      }
    }
  }

  if (count > 0) {
    await batch.commit();
    console.log(\`Migrated \${count} wines with ownerUserId\`);
  } else {
    console.log('No wines to migrate');
  }
}

migrateWines().then(() => process.exit(0));
`);
