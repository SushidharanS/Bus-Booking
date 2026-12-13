// Travelss Bus Booking Client Application Logic
document.addEventListener("DOMContentLoaded", () => {
    // Initialize Lucide Icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // State Management
    let currentBuses = [];
    let currentBookings = [];
    let selectedBus = null;
    let selectedSeats = [];

    // DOM Elements
    const busSearchForm = document.getElementById("busSearchForm");
    const fromInput = document.getElementById("fromInput");
    const toInput = document.getElementById("toInput");
    const dateInput = document.getElementById("dateInput");
    const swapBtn = document.getElementById("swapBtn");
    const busList = document.getElementById("busList");
    const resultsTitle = document.getElementById("resultsTitle");
    const resultsSubtitle = document.getElementById("resultsSubtitle");
    const sortBuses = document.getElementById("sortBuses");

    // Seat Modal Elements
    const seatModalBackdrop = document.getElementById("seatModalBackdrop");
    const closeSeatModal = document.getElementById("closeSeatModal");
    const modalBusName = document.getElementById("modalBusName");
    const modalBusRoute = document.getElementById("modalBusRoute");
    const seatsGrid = document.getElementById("seatsGrid");
    const selectedSeatsText = document.getElementById("selectedSeatsText");
    const baseFareText = document.getElementById("baseFareText");
    const gstText = document.getElementById("gstText");
    const totalFareText = document.getElementById("totalFareText");
    const confirmBookingBtn = document.getElementById("confirmBookingBtn");
    const passengerForm = document.getElementById("passengerForm");

    // Ticket Modal Elements
    const ticketModalBackdrop = document.getElementById("ticketModalBackdrop");
    const closeTicketModalBtn = document.getElementById("closeTicketModalBtn");
    const printTicketBtn = document.getElementById("printTicketBtn");
    const ticketPnr = document.getElementById("ticketPnr");
    const ticketFrom = document.getElementById("ticketFrom");
    const ticketTo = document.getElementById("ticketTo");
    const ticketDepTime = document.getElementById("ticketDepTime");
    const ticketArrTime = document.getElementById("ticketArrTime");
    const ticketDuration = document.getElementById("ticketDuration");
    const ticketPassName = document.getElementById("ticketPassName");
    const ticketDate = document.getElementById("ticketDate");
    const ticketSeats = document.getElementById("ticketSeats");
    const ticketAmount = document.getElementById("ticketAmount");
    const ticketOperator = document.getElementById("ticketOperator");

    // Bookings Section Elements
    const bookingsList = document.getElementById("bookingsList");
    const bookingBadgeCount = document.getElementById("bookingBadgeCount");
    const refreshBookingsBtn = document.getElementById("refreshBookingsBtn");

    // Set Default Travel Date to Today
    const today = new Date().toISOString().split("T")[0];
    dateInput.value = today;
    dateInput.min = today;

    // Fetch initial buses and bookings
    searchBuses(fromInput.value, toInput.value, dateInput.value);
    fetchBookings();

    // 1. Search Form Submission
    busSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        searchBuses(fromInput.value, toInput.value, dateInput.value);
    });

    // 2. City Swap Button
    swapBtn.addEventListener("click", () => {
        const temp = fromInput.value;
        fromInput.value = toInput.value;
        toInput.value = temp;
        showToast("Swapped departure and destination cities", "info");
    });

    // 3. Quick Route Chips
    document.querySelectorAll(".chip").forEach(chip => {
        chip.addEventListener("click", () => {
            const from = chip.getAttribute("data-from");
            const to = chip.getAttribute("data-to");
            fromInput.value = from;
            toInput.value = to;
            searchBuses(from, to, dateInput.value);
        });
    });

    // 4. Sorting Handler
    sortBuses.addEventListener("change", () => {
        applySortingAndRender();
    });

    // 5. Fetch Buses from Backend API
    async function searchBuses(from, to, date) {
        busList.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Searching luxury coaches from <strong>${from}</strong> to <strong>${to}</strong>...</p>
            </div>
        `;

        try {
            const queryParams = new URLSearchParams({ from, to, date });
            const res = await fetch(`/api/buses?${queryParams}`);
            const data = await res.json();

            if (data.success) {
                currentBuses = data.data;
                resultsTitle.textContent = `${data.count} Buses Found for ${from} ➔ ${to}`;
                resultsSubtitle.textContent = `Travel Date: ${date} • Guaranteed on-time departure`;
                applySortingAndRender();
            } else {
                busList.innerHTML = `<div class="empty-state"><p>No buses found for this route.</p></div>`;
            }
        } catch (err) {
            console.error("Error fetching buses:", err);
            busList.innerHTML = `<div class="empty-state"><p>Could not connect to backend server. Make sure the server is running.</p></div>`;
        }
    }

    // 6. Sort and Render Bus Cards
    function applySortingAndRender() {
        const sortVal = sortBuses.value;
        let sorted = [...currentBuses];

        if (sortVal === "price-asc") {
            sorted.sort((a, b) => a.price - b.price);
        } else if (sortVal === "price-desc") {
            sorted.sort((a, b) => b.price - a.price);
        } else if (sortVal === "rating-desc") {
            sorted.sort((a, b) => b.rating - a.rating);
        }

        renderBusCards(sorted);
    }

    function renderBusCards(buses) {
        if (!buses.length) {
            busList.innerHTML = `
                <div class="empty-state">
                    <h3>No direct buses available for this route</h3>
                    <p style="color: var(--text-muted); margin-top: 0.5rem;">Try selecting one of the popular routes above.</p>
                </div>
            `;
            return;
        }

        busList.innerHTML = buses.map(bus => {
            const availableSeatsCount = bus.totalSeats - bus.bookedSeats.length;
            return `
                <div class="bus-card">
                    <div class="bus-card-main">
                        <div>
                            <h3 class="operator-name">${bus.operator}</h3>
                            <span class="bus-type-badge">${bus.type}</span>
                            <div>
                                <span class="bus-rating">★ ${bus.rating}</span>
                                <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 0.4rem;">(${bus.reviewsCount} reviews)</span>
                            </div>
                        </div>

                        <div class="bus-timeline">
                            <div class="time-box">
                                <h4>${bus.departureTime}</h4>
                                <span>${bus.from}</span>
                            </div>
                            <div class="duration-line">
                                <span>${bus.duration}</span>
                                <div class="duration-bar"></div>
                            </div>
                            <div class="time-box" style="text-align: right;">
                                <h4>${bus.arrivalTime}</h4>
                                <span>${bus.to}</span>
                            </div>
                        </div>

                        <div class="bus-pricing">
                            <div class="bus-price">₹${bus.price}</div>
                            <div class="price-sub">${availableSeatsCount} seats left</div>
                        </div>

                        <div class="bus-action">
                            <button class="btn btn-primary btn-select-seats" data-bus-id="${bus.id}">
                                Select Seats
                            </button>
                        </div>
                    </div>

                    <div class="amenities-list">
                        ${bus.amenities.map(a => `<span class="amenity-tag"><i data-lucide="check" style="width: 14px; height: 14px; color: var(--primary);"></i> ${a}</span>`).join('')}
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) {
            lucide.createIcons();
        }

        // Attach Select Seats Button Listeners
        document.querySelectorAll(".btn-select-seats").forEach(btn => {
            btn.addEventListener("click", () => {
                const busId = btn.getAttribute("data-bus-id");
                openSeatModal(busId);
            });
        });
    }

    // 7. Seat Selection Modal
    function openSeatModal(busId) {
        selectedBus = currentBuses.find(b => b.id === busId);
        if (!selectedBus) return;

        selectedSeats = [];
        modalBusName.textContent = selectedBus.operator;
        modalBusRoute.textContent = `${selectedBus.from} ➔ ${selectedBus.to} • ${selectedBus.type}`;
        
        renderSeatsGrid();
        updateFareCalculation();

        seatModalBackdrop.classList.add("active");
        if (window.lucide) lucide.createIcons();
    }

    closeSeatModal.addEventListener("click", () => {
        seatModalBackdrop.classList.remove("active");
    });

    seatModalBackdrop.addEventListener("click", (e) => {
        if (e.target === seatModalBackdrop) {
            seatModalBackdrop.classList.remove("active");
        }
    });

    function renderSeatsGrid() {
        seatsGrid.innerHTML = "";
        for (let i = 1; i <= selectedBus.totalSeats; i++) {
            const isBooked = selectedBus.bookedSeats.includes(i);
            const isSelected = selectedSeats.includes(i);
            
            const seatBtn = document.createElement("button");
            seatBtn.type = "button";
            seatBtn.className = `seat-btn ${isSelected ? 'selected' : ''}`;
            seatBtn.textContent = i;
            if (isBooked) {
                seatBtn.disabled = true;
            } else {
                seatBtn.addEventListener("click", () => toggleSeat(i));
            }
            seatsGrid.appendChild(seatBtn);
        }
    }

    function toggleSeat(seatNum) {
        if (selectedSeats.includes(seatNum)) {
            selectedSeats = selectedSeats.filter(s => s !== seatNum);
        } else {
            if (selectedSeats.length >= 6) {
                showToast("Maximum 6 seats allowed per booking.", "error");
                return;
            }
            selectedSeats.push(seatNum);
        }
        renderSeatsGrid();
        updateFareCalculation();
    }

    function updateFareCalculation() {
        if (!selectedSeats.length) {
            selectedSeatsText.textContent = "None selected";
            baseFareText.textContent = "₹0";
            gstText.textContent = "₹0";
            totalFareText.textContent = "₹0";
            confirmBookingBtn.disabled = true;
            return;
        }

        selectedSeats.sort((a, b) => a - b);
        selectedSeatsText.textContent = selectedSeats.join(", ");
        
        const base = selectedBus.price * selectedSeats.length;
        const gst = Math.round(base * 0.05);
        const total = base + gst;

        baseFareText.textContent = `₹${base.toLocaleString('en-IN')}`;
        gstText.textContent = `₹${gst.toLocaleString('en-IN')}`;
        totalFareText.textContent = `₹${total.toLocaleString('en-IN')}`;
        confirmBookingBtn.disabled = false;
    }

    // 8. Confirm Booking Submission
    passengerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!selectedBus || !selectedSeats.length) {
            showToast("Please select at least one seat.", "error");
            return;
        }

        const name = document.getElementById("passName").value;
        const age = document.getElementById("passAge").value;
        const email = document.getElementById("passEmail").value;
        const phone = document.getElementById("passPhone").value;

        confirmBookingBtn.disabled = true;
        confirmBookingBtn.innerHTML = `<span class="spinner" style="width:16px;height:16px;margin:0 0.5rem 0 0;display:inline-block;"></span> Processing Booking...`;

        try {
            const res = await fetch("/api/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    busId: selectedBus.id,
                    passengerName: name,
                    passengerAge: age,
                    passengerEmail: email,
                    passengerPhone: phone,
                    travelDate: dateInput.value,
                    seats: selectedSeats
                })
            });

            const data = await res.json();

            if (data.success) {
                seatModalBackdrop.classList.remove("active");
                passengerForm.reset();
                showTicketModal(data.booking);
                showToast("Booking Confirmed Successfully!", "success");
                fetchBookings();
                searchBuses(fromInput.value, toInput.value, dateInput.value);
            } else {
                showToast(data.error || "Booking failed.", "error");
            }
        } catch (err) {
            console.error("Booking error:", err);
            showToast("Failed to connect to backend booking service.", "error");
        } finally {
            confirmBookingBtn.disabled = false;
            confirmBookingBtn.innerHTML = `<i data-lucide="check-circle-2"></i> Confirm & Book Ticket`;
            if (window.lucide) lucide.createIcons();
        }
    });

    // 9. Show Ticket Modal
    function showTicketModal(booking) {
        ticketPnr.textContent = booking.pnr;
        ticketFrom.textContent = booking.from;
        ticketTo.textContent = booking.to;
        ticketDepTime.textContent = booking.departureTime;
        ticketArrTime.textContent = booking.arrivalTime;
        ticketDuration.textContent = booking.type;
        ticketPassName.textContent = booking.passengerName;
        ticketDate.textContent = booking.travelDate;
        ticketSeats.textContent = booking.seats.join(", ");
        ticketAmount.textContent = `₹${(booking.fareBreakdown ? booking.fareBreakdown.totalAmount : booking.totalAmount).toLocaleString('en-IN')}`;
        ticketOperator.textContent = booking.operator;

        ticketModalBackdrop.classList.add("active");
        if (window.lucide) lucide.createIcons();
    }

    closeTicketModalBtn.addEventListener("click", () => {
        ticketModalBackdrop.classList.remove("active");
    });

    printTicketBtn.addEventListener("click", () => {
        window.print();
    });

    // 10. My Bookings Fetch & Render
    async function fetchBookings() {
        try {
            const res = await fetch("/api/bookings");
            const data = await res.json();

            if (data.success) {
                currentBookings = data.data;
                const badgeElem = document.getElementById("booking-badge-count");
                if (badgeElem) {
                    badgeElem.textContent = currentBookings.length;
                }
                renderBookings();
            }
        } catch (err) {
            console.error("Error fetching bookings:", err);
        }
    }

    if (refreshBookingsBtn) {
        refreshBookingsBtn.addEventListener("click", () => {
            fetchBookings();
            showToast("Bookings refreshed", "info");
        });
    }

    function renderBookings() {
        if (!currentBookings.length) {
            bookingsList.innerHTML = `<div class="empty-state"><p>No bookings made yet. Search buses above to book your first ride!</p></div>`;
            return;
        }

        bookingsList.innerHTML = currentBookings.map(b => {
            const isConfirmed = b.status === "CONFIRMED";
            return `
                <div class="booking-item-card">
                    <div>
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem;">
                            <span style="font-weight: 700; color: #fff; font-size: 1.1rem;">PNR: ${b.pnr}</span>
                            <span class="booking-badge ${b.status}">${b.status}</span>
                        </div>
                        <p style="color: var(--text-muted); font-size: 0.9rem;">
                            <strong>${b.operator}</strong> • ${b.from} ➔ ${b.to}
                        </p>
                        <p style="color: var(--text-dim); font-size: 0.8rem; margin-top: 0.2rem;">
                            Date: ${b.travelDate} | Seats: ${b.seats.join(", ")} | Passenger: ${b.passengerName}
                        </p>
                    </div>

                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <button class="btn btn-outline btn-view-ticket" data-pnr="${b.pnr}">
                            <i data-lucide="eye" style="width: 16px; height: 16px;"></i> View Ticket
                        </button>
                        ${isConfirmed ? `
                            <button class="btn btn-secondary btn-cancel-booking" data-pnr="${b.pnr}" style="color: var(--danger); border-color: rgba(248, 113, 113, 0.3);">
                                Cancel
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) {
            lucide.createIcons();
        }

        // Attach listeners for View Ticket and Cancel
        document.querySelectorAll(".btn-view-ticket").forEach(btn => {
            btn.addEventListener("click", () => {
                const pnr = btn.getAttribute("data-pnr");
                const b = currentBookings.find(item => item.pnr === pnr);
                if (b) showTicketModal(b);
            });
        });

        document.querySelectorAll(".btn-cancel-booking").forEach(btn => {
            btn.addEventListener("click", async () => {
                const pnr = btn.getAttribute("data-pnr");
                if (confirm(`Are you sure you want to cancel booking ${pnr}?`)) {
                    await cancelBooking(pnr);
                }
            });
        });
    }

    async function cancelBooking(pnr) {
        try {
            const res = await fetch("/api/bookings/cancel", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ pnr })
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message, "info");
                fetchBookings();
                searchBuses(fromInput.value, toInput.value, dateInput.value);
            } else {
                showToast(data.error || "Failed to cancel.", "error");
            }
        } catch (err) {
            console.error("Cancel error:", err);
            showToast("Server error cancelling reservation.", "error");
        }
    }

    // 11. Toast Notifications Helper
    function showToast(message, type = "info") {
        const toastContainer = document.getElementById("toastContainer");
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${message}</span>`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(10px)";
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }
});
