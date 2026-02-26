@echo off
set MYSQL="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
%MYSQL% -u root -pSniper@14 seat_booking_db -e "UPDATE users SET password_hash='$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK' WHERE role='employee';"
%MYSQL% -u root -pSniper@14 seat_booking_db -e "UPDATE users SET password_hash='$2a$10$dnWl4sNDUxo0ftU5BI/VJ.VQoFBH2eQ99DFPM.sqhIQkOgwF/I4f6' WHERE role='admin';"
echo Passwords updated.
