package com.bus_tr.model;

import java.util.List;

public class Bus {
    private String id;
    private String operator;
    private String type;
    private String from;
    private String to;
    private String departureTime;
    private String arrivalTime;
    private String duration;
    private double rating;
    private int reviewsCount;
    private int price;
    private int totalSeats;
    private List<Integer> bookedSeats;
    private List<String> amenities;

    public Bus() {}

    public Bus(String id, String operator, String type, String from, String to,
               String departureTime, String arrivalTime, String duration, double rating,
               int reviewsCount, int price, int totalSeats, List<Integer> bookedSeats,
               List<String> amenities) {
        this.id = id;
        this.operator = operator;
        this.type = type;
        this.from = from;
        this.to = to;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
        this.duration = duration;
        this.rating = rating;
        this.reviewsCount = reviewsCount;
        this.price = price;
        this.totalSeats = totalSeats;
        this.bookedSeats = bookedSeats;
        this.amenities = amenities;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOperator() { return operator; }
    public void setOperator(String operator) { this.operator = operator; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getFrom() { return from; }
    public void setFrom(String from) { this.from = from; }

    public String getTo() { return to; }
    public void setTo(String to) { this.to = to; }

    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

    public String getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public int getReviewsCount() { return reviewsCount; }
    public void setReviewsCount(int reviewsCount) { this.reviewsCount = reviewsCount; }

    public int getPrice() { return price; }
    public void setPrice(int price) { this.price = price; }

    public int getTotalSeats() { return totalSeats; }
    public void setTotalSeats(int totalSeats) { this.totalSeats = totalSeats; }

    public List<Integer> getBookedSeats() { return bookedSeats; }
    public void setBookedSeats(List<Integer> bookedSeats) { this.bookedSeats = bookedSeats; }

    public List<String> getAmenities() { return amenities; }
    public void setAmenities(List<String> amenities) { this.amenities = amenities; }
}
