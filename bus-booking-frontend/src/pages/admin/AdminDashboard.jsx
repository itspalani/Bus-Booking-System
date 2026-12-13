
import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../api/api";
import { AuthContext } from "../../context/AuthContext";

import BusManagement from "./BusManagement";
import RouteManagement from "./RouteManagement";
import ScheduleManagement from "./ScheduleManagement";
import SeatManagement from "./SeatManagement";
import BookingManagement from "./BookingManagement";
import PaymentManagement from "./PaymentManagement";
import CancellationManagement from "./CancellationManagement";

import "./Admin.css";

function AdminDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    const [activePage, setActivePage] = useState("Dashboard");
    const [menuOpen, setMenuOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [counts, setCounts] = useState({
        buses: 0,
        routes: 0,
        schedules: 0,
        seats: 0,
        bookings: 0,
        payments: 0,
        cancellations: 0
    });

    // Sidebar Menu
    const menuItems = [
        { name: "Dashboard", icon: "bi-grid" },
        { name: "Bus Management", icon: "bi-bus-front" },
        { name: "Route Management", icon: "bi-signpost-2" },
        { name: "Schedule Management", icon: "bi-calendar-week" },
        { name: "Seat Management", icon: "bi-ui-checks-grid" },
        { name: "Booking Management", icon: "bi-ticket-perforated" },
        { name: "Payment Management", icon: "bi-credit-card" },
        { name: "Cancellation Management", icon: "bi-x-circle" }
    ];

    // Dashboard Count
    const loadDashboard = async () => {
        setLoading(true);
        setError("");

        const requests = [
            { key: "buses", url: "/admin/buses" },
            { key: "routes", url: "/admin/routes" },
            { key: "schedules", url: "/admin/schedules" },
            { key: "seats", url: "/admin/seats" },
            { key: "bookings", url: "/bookings/admin/all" },
            { key: "payments", url: "/payments/admin/all" },
            { key: "cancellations", url: "/cancellations/admin/all" }
        ];

        const results = await Promise.allSettled(
            requests.map((item) => api.get(item.url))
        );

        const updatedCounts = {
            buses: 0,
            routes: 0,
            schedules: 0,
            seats: 0,
            bookings: 0,
            payments: 0,
            cancellations: 0
        };

        let failedRequests = 0;

        results.forEach((result, index) => {
            const key = requests[index].key;

            if (result.status === "fulfilled") {
                const data = result.value.data;

                updatedCounts[key] = Array.isArray(data)
                    ? data.length
                    : 0;
            } else {
                failedRequests++;
                console.error(
                    requests[index].url,
                    result.reason
                );
            }
        });

        setCounts(updatedCounts);

        if (failedRequests > 0) {
            setError(
                `${failedRequests} dashboard count(s) could not be loaded.`
            );
        }

        setLoading(false);
    };

    // Load dashboard when opening
    useEffect(() => {
        loadDashboard();
    }, []);

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Dashboard Cards
    const dashboardCards = [
        {
            title: "Total Buses",
            count: counts.buses,
            icon: "bi-bus-front",
            color: "blue"
        },
        {
            title: "Total Routes",
            count: counts.routes,
            icon: "bi-signpost-2",
            color: "green"
        },
        {
            title: "Total Schedules",
            count: counts.schedules,
            icon: "bi-calendar-week",
            color: "orange"
        },
        {
            title: "Total Seats",
            count: counts.seats,
            icon: "bi-ui-checks-grid",
            color: "purple"
        },
        {
            title: "Total Bookings",
            count: counts.bookings,
            icon: "bi-ticket-perforated",
            color: "pink"
        },
        {
            title: "Total Payments",
            count: counts.payments,
            icon: "bi-credit-card",
            color: "teal"
        },
        {
            title: "Total Cancellations",
            count: counts.cancellations,
            icon: "bi-x-circle",
            color: "red"
        }
    ];

    // Dashboard Page
    const renderDashboard = () => {
        return (
            <>
                <div className="admin-welcome">
                    <div>
                        <h4>
                            Welcome, {user?.fullName || "Admin"}!
                        </h4>

                        <p className="text-muted mb-0">
                            Manage your Bus Booking System.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={loadDashboard}
                        disabled={loading}
                    >
                        <i className="bi bi-arrow-clockwise me-2"></i>
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                {error && (
                    <div className="alert alert-warning mt-3">
                        {error}
                    </div>
                )}

                <div className="row g-4 mt-2">
                    {dashboardCards.map((card) => (
                        <div
                            className="col-12 col-sm-6 col-xl-3"
                            key={card.title}
                        >
                            <div className="admin-card">

                                <div className="admin-card-info">
                                    <p>{card.title}</p>

                                    <h3>
                                        {loading ? "..." : card.count}
                                    </h3>
                                </div>

                                <div className={`admin-icon ${card.color}`}>
                                    <i className={`bi ${card.icon}`}></i>
                                </div>

                            </div>
                        </div>
                    ))}
                </div>

                <div className="admin-welcome mt-4">
                    <div>
                        <h5>Admin Control Panel</h5>

                        <p className="text-muted mb-0">
                            Select a menu from the sidebar to manage
                            your bus booking application.
                        </p>
                    </div>
                </div>
            </>
        );
    };

    // Page Navigation
    const renderPage = () => {
        switch (activePage) {

            case "Dashboard":
                return renderDashboard();

            case "Bus Management":
                return <BusManagement />;

            case "Route Management":
                return <RouteManagement />;

            case "Schedule Management":
                return <ScheduleManagement />;

            case "Seat Management":
                return <SeatManagement />;

            case "Booking Management":
                return <BookingManagement />;

            case "Payment Management":
                return <PaymentManagement />;

            case "Cancellation Management":
                return <CancellationManagement />;

            default:
                return renderDashboard();
        }
    };

    return (
        <div className="admin-wrapper">

            {/* Sidebar */}
            <aside
                className={`admin-sidebar ${menuOpen ? "show" : ""}`}
            >

                {/* Logo */}
                <div className="admin-sidebar-header">
                    <h4>
                        <i className="bi bi-bus-front-fill me-2"></i>
                        Bus Booking
                    </h4>

                    <p>Admin Panel</p>
                </div>

                {/* Menu */}
                <div className="admin-menu">

                    {menuItems.map((item) => (
                        <button
                            type="button"
                            key={item.name}
                            className={`admin-menu-item ${activePage === item.name ? "active" : ""
                                }`}
                            onClick={() => {
                                setActivePage(item.name);
                                setMenuOpen(false);
                            }}
                        >
                            <i className={`bi ${item.icon}`}></i>

                            <span>{item.name}</span>
                        </button>
                    ))}

                </div>

                {/* Logout */}
                <div className="admin-sidebar-footer">

                    <button
                        type="button"
                        className="admin-menu-item logout-button"
                        onClick={handleLogout}
                    >
                        <i className="bi bi-box-arrow-right"></i>

                        <span>Logout</span>
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="admin-main">

                {/* Top Navbar */}
                <div className="admin-topbar">

                    <div className="d-flex align-items-center gap-3">

                        <button
                            type="button"
                            className="btn btn-light admin-toggle"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            <i className="bi bi-list"></i>
                        </button>

                        <div>
                            <h5>{activePage}</h5>

                            <small className="text-muted">
                                Bus Booking Management System
                            </small>
                        </div>

                    </div>

                    {/* Admin Profile */}
                    <div className="admin-profile">

                        <div className="admin-profile-icon">
                            <i className="bi bi-person-fill"></i>
                        </div>

                        <div>
                            <strong>
                                {user?.fullName || "Admin"}
                            </strong>

                            <small>Administrator</small>
                        </div>

                    </div>

                </div>

                {/* Content */}
                <div className="admin-content">
                    {renderPage()}
                </div>

            </main>

        </div>
    );
}

export default AdminDashboard;
