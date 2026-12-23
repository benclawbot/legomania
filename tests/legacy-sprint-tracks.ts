import type {TrackMeta,WorldId} from '../src/core/contracts';
const route=(id:string,name:string,world:WorldId,layout:string,description:string):TrackMeta=>({id,name,world,layout,description});

/** Campaign order is also the order of the world map and the tutorial. Paths match the brief. */
export const legacyCampaign:TrackMeta[]=[
  route('K1','Breakfast Sprint','kitchen','ST S4 CK S2 R S3 L S3 J1 S3 CK BR S3 BOOST LOOP S3 FN','Thread the breakfast bowls, jump a missing tile, then take the syrup loop.'),
  route('K2','Jam Session','kitchen','ST S4 BL S3 JAM JAM S2 CK BOOST J2 S3 BR S3 BRK S2 CK RU RU S3 RD RD BOOST CORK S3 FN','Cut through strawberry jam, punch the biscuit wall and roll home.'),
  route('K3','Toaster Rocket','kitchen','ST S3 TOAST S4 BR S3 HAMMER S3 CK BOOST LOOP S4 BL S3 BOOST J3 S3 CK BL S2 WALL S3 FN','Bounce off the toaster and thread the whisk for a triple-tile finale.'),
  route('Y1','Sandpit Hop','yard','ST S4 RU S2 J1 S3 L S4 CK SPRING S5 R S3 RD S3 FN','Hop a sandcastle trench before the garden spring launches you skyward.'),
  route('Y2','Timber','yard','ST S4 CK LOG LOG S3 BL S3 BOOST WALL S3 BL S3 CK SPRING S5 BOOST LOOP S3 FN','Two rolling logs, a fence wall ride and one giant grassy loop.'),
  route('Y3','Dino Snack','yard','ST S3 RU RU RU S3 BR S3 CK CAN S3 BR S2 CHOMP S3 BOOST J2 S3 CK RD RD RD S3 FN','Scale the play fort and blast past the dinosaur before its jaws snap shut.'),
  route('A1','Moon Fans','attic','ST S4 BOOST J2 S3 CK BL S3 FAN FAN S3 BL S3 CK BOOST CORK S3 FN','Fan currents buffet the moonlit runway. Hold steady for the corkscrew.'),
  route('A2','Human Cannonball','attic','ST S5 LOOP S3 CK BR S3 CAN S3 BR S3 CK BOOST LOOP S3 BOOST J3 S3 FN','Orbit the lamp moon and cross the attic in a single cannon shot.'),
  route('A3','Orbit Attic','attic','ST S4 BOOST WALL S2 CORK S3 BL S3 CK CAN S3 BL S3 FAN S2 CK BOOST J3 S3 BOOST LOOP S3 FN','Wall, corkscrew, launch: a long orbital transfer round the hanging planets.'),
  route('B1','Slippery Start','bath','ST S4 SOAP SOAP S3 BR S3 CK BOOST J2 S3 BL S3 DUCK S3 CK RU S2 RD S3 FN','Two soap bars, a yellow duck and a sprint over the taps.'),
  route('B2','Duck Alley','bath','ST S4 SOAP BL S3 BOOST LOOP S3 CK CAN S3 BL S3 DUCK S2 DUCK S3 CK BOOST J2 S3 FN','Race a pair of squeaky bath ducks through the splash zone.'),
  route('B3','The Big Drain','bath','ST S4 BOOST CORK S3 BR S3 SOAP SOAP S2 CK RU RU BOOST J3 S3 BR S3 CK CAN S3 BOOST LOOP S4 WALL S3 FN','The final whirlpool: surf a wall after a cannon, a cork and a washbasin loop.'),
];
