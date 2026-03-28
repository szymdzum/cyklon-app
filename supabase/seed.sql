INSERT INTO venues (name, type, city, address, location, description, website, source) VALUES
  -- Katowice
  ('Ludiversum', 'cafe', 'Katowice', 'Mielęckiego 10', ST_MakePoint(19.0238, 50.2599)::geography, 'Kawiarnia planszówkowa z biblioteką 500+ gier.', 'https://ludiversum.pl', 'manual'),
  ('Kufelek', 'pub', 'Katowice', 'Staromiejska 6', ST_MakePoint(19.0258, 50.2595)::geography, 'Pub z grami planszowymi w centrum.', NULL, 'manual'),

  -- Warszawa
  ('Kawadzieścia', 'cafe', 'Warszawa', 'Nowogrodzka 11', ST_MakePoint(21.0101, 52.2277)::geography, 'Kultowa kawiarnia planszówkowa w centrum Warszawy.', 'https://kawadziescia.pl', 'manual'),
  ('Punkt Zwycięstwa', 'store', 'Warszawa', 'Grochowska 315', ST_MakePoint(21.0695, 52.2482)::geography, 'Sklep z grami i regularne wieczory gier.', 'https://punktzwyciestwa.pl', 'manual'),
  ('Boardowa', 'cafe', 'Warszawa', 'Chmielna 26', ST_MakePoint(21.0097, 52.2314)::geography, 'Kawiarnia planszówkowa na Chmielnej.', NULL, 'manual'),

  -- Kraków
  ('Paradox Cafe', 'cafe', 'Kraków', 'Floriańska 35', ST_MakePoint(19.9408, 50.0641)::geography, 'Kawiarnia z grami blisko Rynku.', NULL, 'manual'),
  ('Hex Games', 'store', 'Kraków', 'Krowoderska 55', ST_MakePoint(19.9233, 50.0697)::geography, 'Sklep z grami planszowymi i karcianymi.', 'https://hexgames.pl', 'manual'),

  -- Wrocław
  ('Cybermachina', 'pub', 'Wrocław', 'Przejście Garncarskie 2', ST_MakePoint(17.0282, 51.1101)::geography, 'Pub dla geeków z planszówkami i konsolami.', 'https://cybermachina.com', 'manual'),

  -- Poznań
  ('Helloboard', 'cafe', 'Poznań', 'Św. Marcin 25', ST_MakePoint(16.9191, 52.4064)::geography, 'Kawiarnia planszówkowa w centrum Poznania.', NULL, 'manual'),

  -- Gdańsk
  ('Strefa Planszówek', 'cafe', 'Gdańsk', 'Długa 33/34', ST_MakePoint(18.6514, 54.3489)::geography, 'Kawiarnia z planszówkami na Długiej.', NULL, 'manual'),

  -- Łódź
  ('Feniks Cafe', 'cafe', 'Łódź', 'Piotrkowska 87', ST_MakePoint(19.4558, 51.7628)::geography, 'Kawiarnia planszówkowa na Piotrkowskiej.', NULL, 'manual'),

  -- Lublin
  ('Dobra Gra', 'store', 'Lublin', 'Krakowskie Przedmieście 39', ST_MakePoint(22.5660, 51.2489)::geography, 'Sklep z grami i wieczory planszówkowe.', NULL, 'manual'),

  -- Gliwice
  ('Pionek', 'club', 'Gliwice', 'Zwycięstwa 1', ST_MakePoint(18.6726, 50.2929)::geography, 'Klub planszówkowy, organizator konwentów.', NULL, 'manual'),

  -- Bydgoszcz
  ('Plan-szówka', 'cafe', 'Bydgoszcz', 'Długa 30', ST_MakePoint(18.0044, 53.1219)::geography, 'Kawiarnia planszówkowa.', NULL, 'manual'),

  -- Szczecin
  ('Gra o Tron', 'cafe', 'Szczecin', 'Księcia Bogusława X 2', ST_MakePoint(14.5530, 53.4289)::geography, 'Kawiarnia z grami planszowymi.', NULL, 'manual');
