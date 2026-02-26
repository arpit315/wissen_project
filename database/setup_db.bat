@echo off
set MYSQL="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
%MYSQL% -u root -pSniper@14 < database\schema.sql
echo Schema applied.
%MYSQL% -u root -pSniper@14 < database\seed.sql
echo Seed data inserted.
echo Done! Database is ready.
pause
