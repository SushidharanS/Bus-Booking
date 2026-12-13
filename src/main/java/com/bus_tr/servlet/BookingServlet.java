package com.bus_tr.servlet;

import com.bus_tr.dao.DataStore;
import com.bus_tr.model.Booking;
import com.google.gson.Gson;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.BufferedReader;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet(urlPatterns = {"/api/bookings", "/api/bookings/*", "/api/book"})
public class BookingServlet extends HttpServlet {
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        List<Booking> list = DataStore.getBookings();

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("count", list.size());
        result.put("data", list);

        response.getWriter().write(gson.toJson(result));
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }

        Booking bookingInput = gson.fromJson(sb.toString(), Booking.class);
        if (bookingInput == null || bookingInput.getBusId() == null || bookingInput.getSeats() == null || bookingInput.getSeats().isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Invalid booking payload: busId and seats are required");
            response.getWriter().write(gson.toJson(error));
            return;
        }

        Booking created = DataStore.createBooking(bookingInput);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Booking confirmed successfully!");
        result.put("data", created);
        result.put("booking", created);

        response.setStatus(HttpServletResponse.SC_CREATED);
        response.getWriter().write(gson.toJson(result));
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String pathInfo = request.getPathInfo();
        if (pathInfo != null && pathInfo.startsWith("/")) {
            pathInfo = pathInfo.substring(1);
        }

        if (pathInfo == null || pathInfo.trim().isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "PNR is required to cancel a booking");
            response.getWriter().write(gson.toJson(error));
            return;
        }

        boolean cancelled = DataStore.cancelBooking(pathInfo);
        Map<String, Object> result = new HashMap<>();
        if (cancelled) {
            result.put("success", true);
            result.put("message", "Booking " + pathInfo + " cancelled successfully");
        } else {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            result.put("success", false);
            result.put("message", "Booking not found with PNR: " + pathInfo);
        }

        response.getWriter().write(gson.toJson(result));
    }
}
