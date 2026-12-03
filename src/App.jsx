import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";


import MainLayout from "./layouts/MainLayout";


import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import AcceptInvitation from "./pages/AcceptInvitation";
import { ForgotPassword, ResetPassword } from "./pages/PasswordRecovery";
import Alerts from "./pages/Alerts";
import Incidents from "./pages/Incident";
import AssignmentWorkspace from "./pages/AssignmentWorkspace";
import ThreatIntel from "./pages/ThreatIntel";
import IncidentDetails from "./pages/IncidentDetails";
import IOC from "./pages/IOC";
import Playbooks from "./pages/Playbooks";
import FirewallIntegrations from "./pages/FirewallIntegrations";
import Devices from "./pages/Devices";
import Users from "./pages/Users";
import ChangePassword from "./pages/ChangePassword";





function ProtectedRoute({children}){


    const token =
    localStorage.getItem("token");



    if(!token){


        return (

            <Navigate 
            to="/login"
            replace
            />

        );


    }



    return children;


}







function ProtectedLayout({children}){


return (

<ProtectedRoute>

<MainLayout>

{children}

</MainLayout>

</ProtectedRoute>

);


}









export default function App(){



return (

<BrowserRouter>


<Routes>





{/* LOGIN */}
<Route path="/register" element={<Register />} />
<Route path="/verify-email" element={<VerifyEmail />} />
<Route path="/accept-invitation" element={<AcceptInvitation />} />
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password" element={<ResetPassword />} />

<Route

path="/login"

element={<Login />}

/>







{/* DEFAULT REDIRECT */}

<Route

path="/"

element={
<Navigate 
to="/dashboard"
replace
/>
}

/>









{/* DASHBOARD */}

<Route

path="/dashboard"

element={

<ProtectedLayout>

<Dashboard />

</ProtectedLayout>

}

/>











<Route path="/reports" element={<ProtectedLayout><Reports /></ProtectedLayout>} />

{/* ALERTS */}

<Route

path="/alerts"

element={

<ProtectedLayout>

<Alerts />

</ProtectedLayout>

}

/>











<Route path="/my-incidents" element={<ProtectedLayout><AssignmentWorkspace /></ProtectedLayout>} />

{/* INCIDENT LIST */}

<Route

path="/incidents"

element={

<ProtectedLayout>

<Incidents />

</ProtectedLayout>

}

/>











{/* INCIDENT DETAILS */}

<Route

path="/incidents/:id"

element={

<ProtectedLayout>

<IncidentDetails />

</ProtectedLayout>

}

/>











{/* THREAT INTELLIGENCE */}

<Route

path="/threat-intel"

element={

<ProtectedLayout>

<ThreatIntel />

</ProtectedLayout>

}

/>











{/* IOC MANAGEMENT */}

<Route

path="/ioc"

element={

<ProtectedLayout>

<IOC />

</ProtectedLayout>

}

/>




{/* RESPONSE PLAYBOOKS */}

<Route

path="/playbooks"

element={

<ProtectedLayout>

<Playbooks />

</ProtectedLayout>

}

/>




{/* DEVICES */}

<Route

path="/devices"

element={

<ProtectedLayout>

<Devices />

</ProtectedLayout>

}

/>




<Route path="/firewalls" element={<ProtectedLayout><FirewallIntegrations /></ProtectedLayout>} />
<Route path="/users" element={<ProtectedLayout><Users /></ProtectedLayout>} />
<Route path="/change-password" element={<ProtectedLayout><ChangePassword /></ProtectedLayout>} />

{/* UNKNOWN ROUTE */}

<Route

path="*"

element={

<Navigate 
to="/dashboard"
replace
/>

}

/>






</Routes>


</BrowserRouter>


);


}