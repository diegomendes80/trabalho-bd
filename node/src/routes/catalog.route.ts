import { Router } from "express";
import { catalogController } from "../controllers/catalog.controller";
import { requireAuth } from "../middlewares/auth.middleware";

export const catalogRoutes = Router();

catalogRoutes.use(requireAuth);

catalogRoutes.get("/movies/trending", catalogController.trending);
catalogRoutes.get("/movies/search", catalogController.search);
catalogRoutes.get("/movies/recommended", catalogController.recommended);
catalogRoutes.get("/movies/by-ids", catalogController.byIds);
catalogRoutes.get("/users/me/reviews", catalogController.myReviews);
catalogRoutes.get("/movies/:id/reviews", catalogController.movieReviews);
catalogRoutes.get("/reviews", catalogController.reviews);

catalogRoutes.post("/reviews", catalogController.createReview);
catalogRoutes.put("/reviews/:id", catalogController.updateReview);
catalogRoutes.delete("/reviews/:id", catalogController.deleteReview);