-- Seed initial authentic Indian craft categories

INSERT INTO public.categories (name, slug, description, image_url)
VALUES
  ('Pottery & Terracotta', 'pottery-terracotta', 'Hand-thrown earthenware, matkas, Kulhads, and terracotta lamps', '/uploads/samples/pottery-pot.jpg'),
  ('Handloom Textiles', 'handloom-textiles', 'Tussar silk, Kantha embroidery, Ajrakh block prints, and handwoven sarees', '/uploads/samples/textiles-kantha.jpg'),
  ('Woodcraft & Toys', 'woodcraft-toys', 'Etikoppaka and Channapatna natural-lacquer wooden toys and carvings', '/uploads/samples/woodcraft-etikoppaka.jpg'),
  ('Tribal Jewellery', 'tribal-jewellery', 'Dhokra lost-wax brass jewellery, silver filigree, and beaded ornaments', '/uploads/samples/jewellery-dhokra.jpg'),
  ('Bell Metal & Brass', 'bell-metal-brass', 'Aranmula Kannadi mirrors, Urulis, and temple brassware', '/uploads/samples/metalcraft-aranmula.jpg'),
  ('Bamboo & Cane', 'bamboo-cane', 'Handwoven bamboo baskets, mats, and sustainable cane homeware', '/uploads/samples/bamboo-basket.jpg'),
  ('Folk Art & Paintings', 'folk-art-paintings', 'Madhubani, Warli, Pattachitra, and Molela relief plaques', '/uploads/samples/folkart-molela.jpg')
ON CONFLICT (slug) DO NOTHING;
