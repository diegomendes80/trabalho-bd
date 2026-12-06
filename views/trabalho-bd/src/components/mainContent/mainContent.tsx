
import "./mainContent.scss";
import { Box } from "@mui/material";
import { useEffect, useState } from "react";

import { RatedSection } from "../ratedSection/ratedSection";
import { RecomendedSection } from "../recomendedSection/recomendedSection";

import type { Media } from "../../types/media";
import {
  getPopularMovies,
  getRatedMediaByGenre,
} from "../../services/movies";

export const MainContent = () => {
  const [medias, setMedias] = useState<Media[]>([]);
  const [recomendedMedias, setRecomendedMedias] = useState<Media[]>([]);

  useEffect(() => {
    getPopularMovies().then(setMedias);

    getRatedMediaByGenre([
      "Ação",
      "Ficção Científica",
    ]).then(setRecomendedMedias);
  }, []);

  return (
    <Box component="div" className="main-content-root">
      <RatedSection medias={medias} />
      <RecomendedSection medias={recomendedMedias} />
    </Box>
  );
};
