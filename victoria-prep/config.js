// Block settings for /victoria-prep.
//
// After the race, flip `status` to 'archived' to freeze the site as a read-only
// record: no edits, no drag-and-drop, no cloud writes. Linked Strava details are
// snapshotted into the saved state, so the archive keeps working even after the
// activity feed rolls over.
export const blockConfig = {
  id: 'victoria-2027',
  title: '70.3 Victoria Prep',
  status: 'active', // 'active' | 'archived'
  userId: 'abid-primary',
  startKey: '2027-01-01',
  endKey: '2027-05-30',
  raceKey: '2027-05-30',
  activitiesUrl: 'https://raw.githubusercontent.com/abidrahman/abid-workouts/main/data/activities.json',
};
