import React, { useEffect, useState } from "react";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { useDebounce } from "react-use";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

const API_BASE_URL = "https://api.themoviedb.org/3";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedsearchTerm, setDebouncedSearchTerm] = useState("");
  const [errorMessage, seterrorMessage] = useState("");
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [trendingmovies,settrendingmovies]= useState([]);


  useDebounce(()=>setDebouncedSearchTerm(searchTerm),1000, [searchTerm])

  const fetchMovies = async (query = "") => {
    setIsLoading(true);
    seterrorMessage("");
    try {
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, API_OPTIONS);
      if (!response.ok) {
        throw new Error("Failed");
      }
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        seterrorMessage("No movies found");
        setMovieList([]);
        return;
      }

      setMovieList(data.results || []);
      if(query && data.results.length>0){
        await updateSearchCount(query,data.results[0]);
      }
    } catch (error) {
      console.log(error);
      seterrorMessage("SOME ERROR OCCURED. PLEASE TRY LATER.");
    } finally {
      setIsLoading(false);
    }
  };
  const loadTrendingMovies=async()=>{
    try{
      const movies=await getTrendingMovies();
      settrendingmovies(movies);
    }catch(error){
      console.error(`Error fetching trending movies : ${error}`);
    }
  }
  useEffect(() => {
    fetchMovies(debouncedsearchTerm);
  }, [debouncedsearchTerm]);
  useEffect(()=>{
    loadTrendingMovies();
  },[]);
  return (
    <main>
      <div className="pattern" />
      <div className="wrapper">
        <header>
          <img src="./hero-img.png" alt="Hero Banner" />
          <h1>
            Find <span className="text-gradient">Movies</span> You'll Enjoy
            Without the Hassle
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>
        {
          trendingmovies.length>0 && 
          <section className="trending">
            <h2>Trending Movies</h2>
            <ul>
              {trendingmovies.map((movie,index)=>{
                return(
                  <li key={movie.$id}>
                    <p className="gradient">{index+1}</p>
                    <img src={movie.poster_url} alt={movie.title} />
                  </li>
                )
              })}
            </ul>
          </section>
        }
        <section className="all-movies">
          <h2>ALL Movies</h2>

          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p>{errorMessage}</p>
          ) : (
            <ul>
              {movieList.map((movie) => {
                return <MovieCard key={movie.id} movie={movie} />;
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};
export default App;
