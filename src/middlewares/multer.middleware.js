import multer from "multer"
//it is a middleware to parse(converting raw data into understable structure) 
//bcz express's built in middleware(.user()) does not capable to parse uploaded files

const storage = multer.diskStorage({  //it prodvides stroge in localdiskStorage in mention destination and file name
  destination: function (req, file, cb) {
    cb(null, './public/temp');
  },
  filename: function (req, file, cb) {

    cb(null, file.originalname);
  },
});

export const upload = multer({ storage : storage });