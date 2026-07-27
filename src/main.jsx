import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import Root from './Components/Root/Root';
import RegistrationFormContainer from './Components/Regular Registration/RegistrationFormContainer';
import AdminPanel from './Components/Admin/AdminPanel';
import Login from './Components/Admin/Login';
import PaymentSuccess from './Components/Payment/PaymentSuccess';
import PaymentFail from './Components/Payment/PaymentFail';
import PaymentCancel from './Components/Payment/PaymentCancel';
import AdmissionRegistrationForm from './Components/Regular Registration/AdmissionRegistrationForm';
import StudentLogin from './Components/Student/StudentLogin';
import RegistrationSuccess from './Components/Student/RegistrationSuccess';
import StudentDashboard from './Components/Student/StudentDashboard';
import PaymentFailed from './Components/Payment/PaymentFailed';
import PaymentCancelled from './Components/Payment/PaymentCancelled';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root></Root>,
    children:[
      {
        path:"/",
        element:<AdmissionRegistrationForm></AdmissionRegistrationForm>
      },
      {
        path: "/admin",
        element: <AdminPanel />
      },
      {
        path: "/login",
        element: <Login />
      },
      {
        path: "/payment-success",
        element: <PaymentSuccess />
      },
      {
        path: "/payment-fail",
        element: <PaymentFail />
      },
      {
        path: "/payment-cancel",
        element: <PaymentCancel />
      },
      {
        path: "/student-login",
        element: <StudentLogin />
      },
      {
        path: "/registration-success",
        element: <RegistrationSuccess />
      },
      {
        path: "/student-dashboard",
        element: <StudentDashboard />
      },
      {
        path: "/registration-failed",
        element: <PaymentFailed />
      },
      {
        path: "/registration-cancelled",
        element: <PaymentCancelled />
      }
    ]
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
