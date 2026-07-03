# Blog App (Express + MongoDB + JWT + Zod)

პროექტი შესრულებულია დავალების ყველა პუნქტის მიხედვით:

1. რეგისტრაცია/ავტორიზაცია JWT-ით (`bcryptjs` + `jsonwebtoken`)
2. User მოდელი: `fullName`, `email`, `password`, `birthDate`, `blogs[]`
3. Blog-ის სრული CRUD: `title`, `content`, `author`
4. რელაცია: ბლოგის წაშლისას - ID-ს წაშლა user.blogs-დან; user-ის წაშლისას - მისი ყველა ბლოგის წაშლა
5. `isAuth` middleware ყველა ბლოგის როუტზე
6. Ownership check: `PUT /blogs/:id` და `DELETE /blogs/:id` მუშაობს მხოლოდ ავტორისთვის (403 სხვისთვის)
7. Zod ვალიდაცია User-ისა და Blog-ის ყველა input-ზე

## გაშვება

```bash
npm install
cp .env.example .env   # შეავსეთ MONGO_URI და JWT_SECRET
npm run dev             # ან: npm start
```

სერვერი წამოვა `http://localhost:3000`-ზე (ან `.env`-ში მითითებულ PORT-ზე). საჭიროა მუშა MongoDB (ლოკალური ან Atlas) `MONGO_URI`-ში.

## პროექტის სტრუქტურა

```
db/connect.js            - mongoose კავშირი
models/User.js            - User schema
models/Blog.js            - Blog schema
middlewares/isAuth.js     - JWT ავტორიზაციის middleware
middlewares/validate.js   - ზოგადი zod ვალიდატორის middleware
validators/userValidator.js
validators/blogValidator.js
routes/authRoutes.js      - /auth/sign-up, /auth/sign-in
routes/userRoutes.js      - /users
routes/blogRoutes.js      - /blogs (isAuth დაცული)
main.js                   - აპლიკაციის entry point
```

## Endpoints

### Auth
| Method | Route | Auth | აღწერა |
|---|---|---|---|
| POST | `/auth/sign-up` | - | რეგისტრაცია (`fullName, email, password, birthDate`) |
| POST | `/auth/sign-in` | - | ავტორიზაცია (`email, password`) → აბრუნებს JWT token-ს |

### Users
| Method | Route | Auth | აღწერა |
|---|---|---|---|
| GET | `/users` | - | ყველა მომხმარებელი (populate-ით `blogs`) |
| GET | `/users/:id` | - | ერთი მომხმარებელი |
| PUT | `/users/:id` | 🔒 საკუთარი | პროფილის განახლება (`fullName`, `birthDate`) |
| DELETE | `/users/:id` | 🔒 საკუთარი | ანგარიშისა და მისი ყველა ბლოგის წაშლა |

### Blogs (ყველა როუტი `isAuth`-ით დაცული)
| Method | Route | აღწერა |
|---|---|---|
| GET | `/blogs` | ყველა ბლოგი |
| GET | `/blogs/:id` | ერთი ბლოგი |
| POST | `/blogs` | ბლოგის შექმნა (`title`, `content`) — ავტორი = ლოგინირებული user |
| PUT | `/blogs/:id` | განახლება — მხოლოდ საკუთარი ბლოგისთვის, სხვაგვარად `403` |
| DELETE | `/blogs/:id` | წაშლა — მხოლოდ საკუთარი ბლოგისთვის, სხვაგვარად `403` |

### ავტორიზაცია მოთხოვნაზე

დაცულ როუტებზე საჭიროა header:
```
Authorization: Bearer <token>
```
token მიიღება `sign-up`/`sign-in` პასუხიდან.

## შენიშვნა ტესტირებაზე

ამ სანდბოქსში მუშა MongoDB ინსტანსი არ არის ხელმისაწვდომი, ამიტომ სრული end-to-end ტესტი (DB-სთან ერთად) ვერ ჩატარდა. თუმცა შემოწმებულია:
- ყველა მოდულის სინტაქსური სისწორე (loading test）
- Zod ვალიდაციის ლოგიკა (არასწორი payload-ებზე სწორი 400 პასუხები)
- `isAuth` middleware-ის მუშაობა (token-ის გარეშე/არასწორი token-ით 401)

რეკომენდებულია პროექტის გაშვება ლოკალურ ან Atlas MongoDB-სთან ერთად სრული ფლოუს გასატესტად (sign-up → sign-in → create blog → update/delete ownership შემოწმებით).
