package com.bus_tr.model;

import java.util.List;

public class Booking {
    private String pnr;
    private String busId;
    private String operator;
    private String from;
    private String to;
    private String travelDate;
    private String departureTime;
    private String passengerName;
    private String passengerEmail;
    private String passengerPhone;
    private List<Integer> seats;
    private int totalAmount;
    private String status;
    private String bookedAt;

    public Booking() {}

    public Booking(String pnr, String busId, String operator, String from, String to,
                   String travelDate, String departureTime, String passengerName,
                   String passengerEmail, String passengerPhone, List<Integer> seats,
                   int totalAmount, String status, String bookedAt) {
        this.pnr = pnr;
        this.busId = busId;
        this.operator = operator;
        this.from = from;
        this.to = to;
        this.travelDate = travelDate;
        this.departureTime = departureTime;
        this.passengerName = passengerName;
        this.passengerEmail = passengerEmail;
        this.passengerPhone = passengerPhone;
        this.seats = seats;
        this.totalAmount = totalAmount;
        this.status = status;
        this.bookedAt = bookedAt;
    }

    public String getPnr() { return pnr; }
    public void setPnr(String pnr) { this.pnr = pnr; }

    public String getBusId() { return busId; }
    public void setBusId(String busId) { this.busId = busId; }

    public String getOperator() { return operator; }
    public void setOperator(String operator) { this.operator = operator; }

    public String getFrom() { return from; }
    public void setFrom(String from) { this.from = from; }

    public String getTo() { return to; }
    public void setTo(String to) { this.to = to; }

    public String getTravelDate() { return travelDate; }
    public void setTravelDate(String travelDate) { this.travelDate = travelDate; }

    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

    public String getPassengerName() { return passengerName; }
    public void setPassengerName(String passengerName) { this.passengerName = passengerName; }

    public String getPassengerEmail() { return passengerEmail; }
    public void setPassengerEmail(String passengerEmail) { this.passengerEmail = passengerEmail; }

    public String getPassengerPhone() { return passengerPhone; }
    public void setPassengerPhone(String passengerPhone) { this.passengerPhone = passengerPhone; }

    public List<Integer> getSeats() { return seats; }
    public void setSeats(List<Integer> seats) { this.seats = seats; }

    public int getTotalAmount() { return totalAmount; }
    public void setTotalAmount(int totalAmount) { this.totalAmount = totalAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getBookedAt() { return bookedAt; }
    public void setBookedAt(String bookedAt) { this.bookedAt = bookedAt; }
}
