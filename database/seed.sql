-- ============================================================
-- SEED DATA - Seat Booking Management System
-- ============================================================
USE seat_booking_db;

-- Batches
INSERT INTO batches (id, name) VALUES (1, 'Batch 1'), (2, 'Batch 2');

-- Squads (5 per batch)
INSERT INTO squads (id, name, batch_id) VALUES
  (1, 'Squad A', 1), (2, 'Squad B', 1), (3, 'Squad C', 1), (4, 'Squad D', 1), (5, 'Squad E', 1),
  (6, 'Squad F', 2), (7, 'Squad G', 2), (8, 'Squad H', 2), (9, 'Squad I', 2), (10, 'Squad J', 2);

-- Admin user (password: Admin@123)
INSERT INTO users (name, email, password_hash, batch_id, squad_id, role) VALUES
  ('Admin User', 'admin@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'admin');

-- Batch 1 employees (50 users across squads 1-5)
INSERT INTO users (name, email, password_hash, batch_id, squad_id, role) VALUES
  -- Squad 1
  ('Alice Johnson', 'alice.johnson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Bob Smith', 'bob.smith@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Carol White', 'carol.white@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('David Brown', 'david.brown@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Eva Davis', 'eva.davis@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Frank Miller', 'frank.miller@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Grace Wilson', 'grace.wilson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Henry Moore', 'henry.moore@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Iris Taylor', 'iris.taylor@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  ('Jack Anderson', 'jack.anderson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 1, 'employee'),
  -- Squad 2
  ('Karen Thomas', 'karen.thomas@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Liam Jackson', 'liam.jackson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Mia Harris', 'mia.harris@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Noah Martin', 'noah.martin@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Olivia Garcia', 'olivia.garcia@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Peter Martinez', 'peter.martinez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Quinn Robinson', 'quinn.robinson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Rachel Clark', 'rachel.clark@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Sam Rodriguez', 'sam.rodriguez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  ('Tina Lewis', 'tina.lewis@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 2, 'employee'),
  -- Squad 3
  ('Uma Lee', 'uma.lee@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Victor Walker', 'victor.walker@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Wendy Hall', 'wendy.hall@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Xander Allen', 'xander.allen@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Yara Young', 'yara.young@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Zane Hernandez', 'zane.hernandez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Amy King', 'amy.king@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Brian Wright', 'brian.wright@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Chloe Lopez', 'chloe.lopez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  ('Dylan Hill', 'dylan.hill@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 3, 'employee'),
  -- Squad 4
  ('Elena Scott', 'elena.scott@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Finn Green', 'finn.green@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Gina Adams', 'gina.adams@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Hugo Baker', 'hugo.baker@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Isla Gonzalez', 'isla.gonzalez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Jake Nelson', 'jake.nelson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Kira Carter', 'kira.carter@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Leo Mitchell', 'leo.mitchell@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Maya Perez', 'maya.perez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  ('Nate Roberts', 'nate.roberts@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 4, 'employee'),
  -- Squad 5
  ('Ora Turner', 'ora.turner@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Paul Phillips', 'paul.phillips@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Quinn Campbell', 'quinn.campbell@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Rita Parker', 'rita.parker@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Steve Evans', 'steve.evans@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Tara Edwards', 'tara.edwards@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Umar Collins', 'umar.collins@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Vera Stewart', 'vera.stewart@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Will Sanchez', 'will.sanchez@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee'),
  ('Xena Morris', 'xena.morris@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 1, 5, 'employee');

-- Batch 2 employees (50 users across squads 6-10)
INSERT INTO users (name, email, password_hash, batch_id, squad_id, role) VALUES
  -- Squad 6
  ('Aaron Rogers', 'aaron.rogers@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Beth Hughes', 'beth.hughes@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Carlos Price', 'carlos.price@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Diana Flores', 'diana.flores@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Ethan Rivera', 'ethan.rivera@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Fiona Cook', 'fiona.cook@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('George Morgan', 'george.morgan@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Hannah Bell', 'hannah.bell@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Isaac Murphy', 'isaac.murphy@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  ('Julia Bailey', 'julia.bailey@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 6, 'employee'),
  -- Squad 7
  ('Kevin Reed', 'kevin.reed@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Laura Cox', 'laura.cox@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Mike Ward', 'mike.ward@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Nina Richardson', 'nina.richardson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Oscar Watson', 'oscar.watson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Pam Brooks', 'pam.brooks@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Ryan Kelly', 'ryan.kelly@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Sara Sanders', 'sara.sanders@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Tom Price', 'tom.price@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  ('Uma Powell', 'uma.powell@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 7, 'employee'),
  -- Squad 8
  ('Vince Long', 'vince.long@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Wanda Patterson', 'wanda.patterson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Xavier Hughes', 'xavier.hughes@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Yasmin Griffin', 'yasmin.griffin@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Zack Foster', 'zack.foster@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Anna Bryant', 'anna.bryant@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Brad Alexander', 'brad.alexander@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Cara Russell', 'cara.russell@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Derek Griffin', 'derek.griffin@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  ('Emily Diaz', 'emily.diaz@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 8, 'employee'),
  -- Squad 9
  ('Fred Hayes', 'fred.hayes@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Gale Myers', 'gale.myers@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Hank Ford', 'hank.ford@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Ivy Hamilton', 'ivy.hamilton@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Joel Graham', 'joel.graham@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Kate Sullivan', 'kate.sullivan@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Leon Wallace', 'leon.wallace@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Mona West', 'mona.west@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Ned Cole', 'ned.cole@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  ('Opal Jordan', 'opal.jordan@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 9, 'employee'),
  -- Squad 10
  ('Phil Owens', 'phil.owens@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Quin Freeman', 'quin.freeman@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Rose Wells', 'rose.wells@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Sean Webb', 'sean.webb@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Tess Simpson', 'tess.simpson@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Ulrich Stevens', 'ulrich.stevens@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Violet Tucker', 'violet.tucker@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Wade Porter', 'wade.porter@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Xara Hunter', 'xara.hunter@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee'),
  ('Yuri Hicks', 'yuri.hicks@wissen.com', '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK', 2, 10, 'employee');
