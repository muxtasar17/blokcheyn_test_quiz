const USER_KEY = "quiz_user_id";
const PROGRESS_KEY = "quiz_progress";
const LAST_RESULT_KEY = "quiz_last_result";

export const getOrCreateUserId = () => {
  let userId = localStorage.getItem(USER_KEY);
  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem(USER_KEY, userId);
  }
  return userId;
};

export const saveProgress = (data) => {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
};

export const getProgress = () => {
  const raw = localStorage.getItem(PROGRESS_KEY);
  return raw ? JSON.parse(raw) : null;
};

export const clearProgress = () => {
  localStorage.removeItem(PROGRESS_KEY);
};

export const saveLastResult = (data) => {
  localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(data));
};

export const getLastResult = () => {
  const raw = localStorage.getItem(LAST_RESULT_KEY);
  return raw ? JSON.parse(raw) : null;
};
