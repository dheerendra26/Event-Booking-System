# 🎟️ Fiesta - Event Booking System

**Fiesta** is a full-stack web application that allows users to browse, book, and manage event reservations. Built using the **MERN stack** with **MySQL** as the database, the platform provides secure login functionality and real-time seat availability.

## 🔐 Hero Page

![Hero Page](./website-demo/Hero-Page.png)

## 🚀 Live Demo

[View Live Demo](https://fiesta-booking.netlify.app)

Login as admin to use it at full potential - 
```bash
username : admin1@gmail.com
password : 1234
```


## 🚀 Features

- User **signup** and **login** powered by JWT authentication  
- Browse a list of upcoming **events** with key details including name, location, date, total seats, and available seats  
- **Book events** with validation against real-time seat availability  
- Automatic **seat count updates** after each successful booking  
- Clear **confirmation messages** for successful reservations  

**Alerts Triggered When:**
- User attempts actions without being logged in  
- Requested seat count exceeds the available seats  

### Frontend & Backend
- Intuitive and responsive interface built with **React.js**  
- Backend implemented using **Node.js** and **Express.js**  
- Robust relational data management supported by **MySQL**  

## 👨‍💼 Admin Capabilities
- Create new events  
- View summarized event data  
- Update existing events  
- Delete events  
- View bookings for events they have published  
- Access only their own events, ensuring data isolation  


## 🛠️ Tech Stack

- **Frontend**: React.js, HTML, CSS, JavaScript  
- **Backend**: Node.js, Express.js  
- **Database**: MySQL (via Sequelize / mysql2)  
- **Authentication**: JWT-based  

**Hosting**:  
- **Frontend**: Netlify  
- **Backend**: Render


# 📍 How It Works

## 👤 User Capabilities

- 📝 Register an account  
- 🔐 Login to the platform  
- 📅 View a list of all upcoming events  
- 🎟️ Book an event for:
  - Themselves
  - A group (specify number of people)
- ❌ Cancel their booking  
- 💬 Submit reviews and comments — *only allowed if the user attended the event and the event has ended*  

## 🛠️ Admin Capabilities

- 👤 Create new admin users  
- 📊 Access and manage the Admin Dashboard  
- 🗓️ Create new events  
- 📋 View all bookings  
- 📝 View all events  
- ✏️ Edit or update existing event details  


## 🔁 Booking Flow

1. **User logs in or signs up**  
2. **Upcoming events are fetched and displayed**  
3. **Each event displays available seats**  
4. **User books an event** → selects number of people  
5. **Backend validates**:
   - ✅ Login/authentication status  
   - ✅ Seat availability for the event  
6. **Booking is confirmed**:
   - Remaining seats are updated  
   - Booking is saved with user and event info  
7. **After event completion**, user can:
   - Submit a **review**
   - Write **comments**


## 📚 Documentation

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Project Setup](docs/PROJECT_SETUP.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Environment Variables](docs/ENVIRONMENT_VARIABLES.md)

