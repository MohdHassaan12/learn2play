import { decode } from "jwt-js-decode";

const initialState = {
  isAuthenticated: false,
  userProfile: {
    profileImage: null,
  },
};

const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;
if (token) {
  try {
    let jwt = decode(token);
    const user = jwt?.payload?.user;
    if (user) {
      initialState.isAuthenticated = true;
      let profileImage = user.profileImage;
      if (profileImage) {
        initialState.userProfile.profileImage = profileImage;
      }
    } else {
      localStorage.removeItem("token");
    }
  } catch (err) {
    console.error("Invalid token found, clearing:", err);
    localStorage.removeItem("token");
  }
}

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case "LOGIN_SUCCESS":
      return {
        ...state,
        isAuthenticated: true
      };
    case "UPDATE_PROFILE_IMAGE":
      return {
        ...state,
        userProfile: {
          ...state.userProfile,
          profileImage: action.payload,
        },
      };
    default:
      return state;
  }
};

export default authReducer;
