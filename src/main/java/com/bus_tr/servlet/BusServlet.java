package com.bus_tr.servlet;

import com.bus_tr.dao.DataStore;
import com.bus_tr.model.Bus;
import com.google.gson.Gson;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/buses")
public class BusServlet extends HttpServlet {
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String from = request.getParameter("from");
        String to = request.getParameter("to");

        List<Bus> list = DataStore.getBuses(from, to);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("count", list.size());
        result.put("data", list);

        response.getWriter().write(gson.toJson(result));
    }
}
