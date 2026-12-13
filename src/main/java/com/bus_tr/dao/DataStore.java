package com.bus_tr.dao;

import com.bus_tr.model.Booking;
import com.bus_tr.model.Bus;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

public class DataStore {
    private static final List<Bus> buses = new CopyOnWriteArrayList<>();
    private static final List<Booking> bookings = new CopyOnWriteArrayList<>();

    static {
        // Initial Buses
        buses.add(new Bus(
            "BUS-101",
            "Travelss Royal Express",
            "AC Sleeper 2+1 (Multi-Axle)",
            "Mumbai",
            "Goa",
            "21:00",
            "07:30",
            "10h 30m",
            4.8,
            342,
            1250,
            30,
            new ArrayList<>(Arrays.asList(3, 7, 8, 14, 15, 22)),
            Arrays.asList("WiFi", "Charging Point", "Blanket", "Water Bottle", "Live Tracking")
        ));

        buses.add(new Bus(
            "BUS-102",
            "Travelss Platinum Cruiser",
            "Volvo 9600 Multi-Axle Luxury",
            "Bangalore",
            "Chennai",
            "06:00",
            "11:45",
            "5h 45m",
            4.9,
            512,
            850,
            36,
            new ArrayList<>(Arrays.asList(1, 2, 9, 10, 11, 20, 25)),
            Arrays.asList("WiFi", "Snacks", "Charging Point", "Emergency SOS", "Reclining Seats")
        ));

        buses.add(new Bus(
            "BUS-103",
            "Travelss Falcon Liner",
            "Scania Semi-Sleeper AC",
            "Delhi",
            "Jaipur",
            "08:30",
            "14:00",
            "5h 30m",
            4.7,
            289,
            650,
            40,
            new ArrayList<>(Arrays.asList(4, 5, 12, 18, 19, 30)),
            Arrays.asList("Charging Point", "Water Bottle", "Reading Light", "Music System")
        ));

        buses.add(new Bus(
            "BUS-104",
            "Travelss Night Rider",
            "BharatBenz AC Sleeper (2+1)",
            "Hyderabad",
            "Bangalore",
            "22:15",
            "06:45",
            "8h 30m",
            4.8,
            420,
            1100,
            32,
            new ArrayList<>(Arrays.asList(2, 6, 12, 16, 21, 28)),
            Arrays.asList("WiFi", "Blanket", "Pillow", "Reading Light", "GPS Tracking")
        ));

        buses.add(new Bus(
            "BUS-105",
            "Travelss Eco Electric",
            "Pure Electric Superfast AC",
            "Pune",
            "Goa",
            "20:30",
            "06:00",
            "9h 30m",
            4.9,
            198,
            1350,
            28,
            new ArrayList<>(Arrays.asList(1, 5, 9, 13, 20)),
            Arrays.asList("Zero Emission", "High Speed WiFi", "USB-C Fast Charging", "Ergonomic Seats")
        ));

        buses.add(new Bus(
            "BUS-106",
            "Travelss Starline",
            "AC Seater / Sleeper Hybrid",
            "Delhi",
            "Manali",
            "18:00",
            "08:30",
            "14h 30m",
            4.6,
            650,
            1450,
            36,
            new ArrayList<>(Arrays.asList(10, 11, 12, 23, 24, 25, 26)),
            Arrays.asList("Heater / AC", "Mountain Suspension", "Hot Beverages", "Blanket")
        ));

        // Initial Demo Booking
        bookings.add(new Booking(
            "TRV-849201",
            "BUS-101",
            "Travelss Royal Express",
            "Mumbai",
            "Goa",
            "2026-08-30",
            "21:00",
            "Rohit Sharma",
            "rohit@example.com",
            "+91 9876543210",
            new ArrayList<>(Arrays.asList(7, 8)),
            2625,
            "CONFIRMED",
            LocalDateTime.now().format(DateTimeFormatter.ISO_DATE_TIME)
        ));
    }

    public static List<Bus> getBuses(String from, String to) {
        return buses.stream().filter(b -> {
            boolean matchesFrom = (from == null || from.trim().isEmpty()) ||
                b.getFrom().toLowerCase().contains(from.trim().toLowerCase());
            boolean matchesTo = (to == null || to.trim().isEmpty()) ||
                b.getTo().toLowerCase().contains(to.trim().toLowerCase());
            return matchesFrom && matchesTo;
        }).collect(Collectors.toList());
    }

    public static Bus getBusById(String id) {
        return buses.stream().filter(b -> b.getId().equalsIgnoreCase(id)).findFirst().orElse(null);
    }

    public static List<Booking> getBookings() {
        return new ArrayList<>(bookings);
    }

    public static synchronized Booking createBooking(Booking newBooking) {
        Bus bus = getBusById(newBooking.getBusId());
        if (bus != null && newBooking.getSeats() != null) {
            List<Integer> booked = new ArrayList<>(bus.getBookedSeats());
            for (Integer seat : newBooking.getSeats()) {
                if (!booked.contains(seat)) {
                    booked.add(seat);
                }
            }
            bus.setBookedSeats(booked);
            newBooking.setOperator(bus.getOperator());
            newBooking.setFrom(bus.getFrom());
            newBooking.setTo(bus.getTo());
            newBooking.setDepartureTime(bus.getDepartureTime());
        }

        String pnr = "TRV-" + (int)(100000 + Math.random() * 900000);
        newBooking.setPnr(pnr);
        newBooking.setStatus("CONFIRMED");
        newBooking.setBookedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_DATE_TIME));

        bookings.add(0, newBooking);
        return newBooking;
    }

    public static synchronized boolean cancelBooking(String pnr) {
        Booking found = null;
        for (Booking b : bookings) {
            if (b.getPnr().equalsIgnoreCase(pnr)) {
                found = b;
                break;
            }
        }
        if (found != null) {
            Bus bus = getBusById(found.getBusId());
            if (bus != null && found.getSeats() != null) {
                List<Integer> booked = new ArrayList<>(bus.getBookedSeats());
                booked.removeAll(found.getSeats());
                bus.setBookedSeats(booked);
            }
            bookings.remove(found);
            return true;
        }
        return false;
    }
}
