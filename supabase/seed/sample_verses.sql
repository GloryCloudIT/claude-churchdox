-- Sample KJV verses for development
-- Genesis 1:1-31 for testing

INSERT INTO verses (book_id, chapter, verse_number, text) VALUES
(1, 1, 1, 'In the beginning God created the heaven and the earth.'),
(1, 1, 2, 'And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.'),
(1, 1, 3, 'And God said, Let there be light: and there was light.'),
(1, 1, 4, 'And God saw the light, that it was good: and God divided the light from the darkness.'),
(1, 1, 5, 'And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.'),
(1, 1, 6, 'And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters.'),
(1, 1, 7, 'And God made the firmament, and divided the waters which were under the firmament from the waters which were above the firmament: and it was so.'),
(1, 1, 8, 'And God called the firmament Heaven. And the evening and the morning were the second day.'),
(1, 1, 9, 'And God said, Let the waters under the heaven be gathered together unto one place, and let the dry land appear: and it was so.'),
(1, 1, 10, 'And God called the dry land Earth; and the gathering together of the waters called he Seas: and God saw that it was good.'),
(1, 1, 26, 'And God said, Let us make man in our image, after our likeness: and let them have dominion over the fish of the sea, and over the fowl of the air, and over the cattle, and over all the earth, and over every creeping thing that creepeth upon the earth.'),
(1, 1, 27, 'So God created man in his own image, in the image of God created he him; male and female created he them.'),
(1, 1, 28, 'And God blessed them, and God said unto them, Be fruitful, and multiply, and replenish the earth, and subdue it: and have dominion over the fish of the sea, and over the fowl of the air, and over every living thing that moveth upon the earth.'),
(1, 1, 31, 'And God saw every thing that he had made, and, behold, it was very good. And the evening and the morning were the sixth day.');

-- Add John 3:16 for testing search
INSERT INTO verses (book_id, chapter, verse_number, text) VALUES
(43, 3, 16, 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.');
