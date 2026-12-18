import React from "react";
import { Provider } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import store from "./redux/store"; // Assuming you have a file for Redux store setup

import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Home from "./views/home";
import Courses from "./views/courses";
import Blog from "./views/blog";
import AboutUs from "./views/aboutUs";
import Forum from "./views/forum";
import ForumDetails from "./views/forumDetails";
import AdminDashboard from "./views/adminDashboard/adminDashboard";
import TeacherDashboard from "./views/teacherDashboard/teacherDashboard";
import StudentDashboard from "./views/studentDashboard/studentDashboard";
import Login from "./views/login";

// import "./assets/styles/style.css";
import './assets/styles/main.scss';
import CourseDetails from "./views/courseDetails";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import SportsDetails from "./views/sportsDetails";
import ForgotPassword from "./views/forgotPassword";


if (ReactQuill?.Quill?.debug) {
  ReactQuill.Quill.debug('warn');
}

function App() {
  return (
    <Provider store={store}>
      <div className="app-wrapper d-flex flex-column min-vh-100">
        <Navbar />
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses type="all" />} />
            <Route path="/course-details/:id" element={<CourseDetails />} />
            <Route path="/aboutUs" element={<AboutUs />} />
            <Route path="/forum" element={<Forum />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="/teacher/*" element={<TeacherDashboard />} />
            <Route path="/student/*" element={<StudentDashboard />} />
            <Route path="/login" element={<Login layout="login" />} />
            <Route path="/register" element={<Login layout="register" />} />
            <Route path="/forget-password" element={<ForgotPassword />} />
            <Route path='/forum-details/:id' element={<ForumDetails/>}/>
            <Route path='/sports' element={<Courses type="sports" />} />
            <Route path='/sports-details/:sport?' element={<SportsDetails/>}/>
          </Routes>
        </main>
        <Footer />
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    </Provider>
  );
}

export default App;
