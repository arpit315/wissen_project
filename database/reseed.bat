@echo off
set MYSQL="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
%MYSQL% -u root -pSniper@14 seat_booking_db < database\seed.sql
echo Seed data re-applied with correct password hashes.
