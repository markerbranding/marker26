"use client";

import {
  useMemo,
  useRef,
  useState,
  useEffect
} from "react";

import {
  usePathname,
  useRouter,
  useSearchParams
} from "next/navigation";

import {useTranslations} from "next-intl";

import "./filter.scss";

import ProjectCard, {
  type ProjectCardProps
} from "@/app/globals/components/cards/ProjectCard";

import {useGsapCore} from "@/app/globals/lib/gsapClient";
import Svg from "@/app/globals/components/img/Svg";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
//import CursorTooltip from "../cards/OnMouseOver";

export type ProjectCardWithMeta =
  ProjectCardProps & {
    categoryKey: string;
    disciplines?: Option[];
    sectorKey: string;
    createdAt: string;
    sector: string;
    featuredInGrid?: boolean;
  };

type Option = {
  key: string;
  label: string;
};

type Props = {
  projects: ProjectCardWithMeta[];
  categories: Option[];
  sectors: Option[];
};

type SortOption =
  | "newest"
  | "oldest"
  | "az";

const PAGE_SIZE = 18;


/*
 * ==========================================
 * AGRUPAR PROYECTOS
 * ==========================================
 */

function groupProjectsAlternating<
  T extends {slug: string}
>(
  projects: T[],
  sizes = [5, 4]
): T[][] {
  const groups: T[][] = [];

  let i = 0;
  let sizeIndex = 0;

  while (i < projects.length) {
    const size = sizes[sizeIndex];

    const slice = projects.slice(
      i,
      i + size
    );

    if (!slice.length) break;

    groups.push(slice);

    i += slice.length;

    sizeIndex =
      (sizeIndex + 1) %
      sizes.length;
  }

  return groups;
}


/*
 * ==========================================
 * REORDENAR FEATURED
 * ==========================================
 */

function largeCardIndex(rowIndex: number) {
  return rowIndex % 4 === 2 ? 0 : 2;
}

function reorderGroupForFeatured<
  T extends {
    featuredInGrid?: boolean;
  }
>(
  group: T[],
  rowIndex: number
): T[] {
  if (group.length !== 5) {
    return group;
  }

  const featuredIndex =
    group.findIndex(
      (project) =>
        project.featuredInGrid
    );

  if (featuredIndex === -1) {
    return group;
  }

  const targetPos = largeCardIndex(rowIndex);

  if (
    featuredIndex === targetPos
  ) {
    return group;
  }

  const clone = [...group];

  const [featured] =
    clone.splice(
      featuredIndex,
      1
    );

  clone.splice(
    targetPos,
    0,
    featured
  );

  return clone;
}


/*
 * ==========================================
 * COMPONENTE
 * ==========================================
 */

export default function ProjectsFilterGrid({
  projects,
  categories,
  sectors
}: Props) {
  const tList =
    useTranslations(
      "ProjectsList"
    );

  const {gsap} =
    useGsapCore();

  const router =
    useRouter();

  const pathname =
    usePathname();

  const searchParams =
    useSearchParams();

  const disciplineParam = searchParams.get("discipline");
  const activeDiscipline = projects
    .flatMap((project) => project.disciplines ?? [])
    .find(({key}) => key === disciplineParam);
  const disciplineKey = activeDiscipline ? disciplineParam : null;



  /*
   * ========================================
   * VALIDAR PARAMS INICIALES
   * ========================================
   */

  const getValidCategory = () => {
    const param =
      searchParams.get(
        "category"
      );

    if (!param) {
      return "all";
    }

    const exists =
      categories.some(
        (category) =>
          category.key === param
      );

    return exists
      ? param
      : "all";
  };

  const getValidSector = () => {
    const param =
      searchParams.get(
        "sector"
      );

    if (!param) {
      return "all";
    }

    const exists =
      sectors.some(
        (sector) =>
          sector.key === param
      );

    return exists
      ? param
      : "all";
  };

  const getValidSort =
    (): SortOption => {
      const param =
        searchParams.get(
          "sort"
        );

      if (
        param === "oldest" ||
        param === "az"
      ) {
        return param;
      }

      return "newest";
    };


  /*
   * ========================================
   * ESTADOS
   * ========================================
   */

  const [
    selectedCategory,
    setSelectedCategory
  ] = useState<string>(
    getValidCategory
  );

  const [
    selectedSector,
    setSelectedSector
  ] = useState<string>(
    getValidSector
  );

  const [
    sortBy,
    setSortBy
  ] =
    useState<SortOption>(
      getValidSort
    );

  const [
    visibleCount,
    setVisibleCount
  ] =
    useState(
      PAGE_SIZE
    );

  const [
    lastAnimatedCount,
    setLastAnimatedCount
  ] =
    useState(
      PAGE_SIZE
    );


  /*
   * ========================================
   * REFS
   * ========================================
   */

  const rootRef =
    useRef<HTMLElement | null>(
      null
    );

  const filtersRef =
    useRef<HTMLDivElement | null>(
      null
    );

  const rowsRef =
    useRef<HTMLDivElement | null>(
      null
    );

  const filtersAnimatedRef =
    useRef(false);


  /*
   * ========================================
   * ACTUALIZAR QUERY PARAMS
   * ========================================
   */

  const updateSearchParams = ({
    category =
      selectedCategory,

    sector =
      selectedSector,

    discipline = disciplineKey,

    sort =
      sortBy
  }: {
    category?: string;
    sector?: string;
    sort?: SortOption;
    discipline?: string | null;
  }) => {
    const params =
      new URLSearchParams(
        searchParams.toString()
      );


    /*
     * CATEGORY
     */

    if (
      category === "all"
    ) {
      params.delete(
        "category"
      );
    } else {
      params.set(
        "category",
        category
      );
    }


    /*
     * SECTOR
     */

    if (
      sector === "all"
    ) {
      params.delete(
        "sector"
      );
    } else {
      params.set(
        "sector",
        sector
      );
    }


    /*
     * SORT
     *
     * newest es default,
     * así que no lo añadimos
     * a la URL.
     */

    if (
      sort === "newest"
    ) {
      params.delete(
        "sort"
      );
    } else {
      params.set(
        "sort",
        sort
      );
    }


    if (discipline) params.set("discipline", discipline);
    else params.delete("discipline");

    const query =
      params.toString();

    const url =
      query
        ? `${pathname}?${query}`
        : pathname;

    router.replace(
      url,
      {
        scroll: false
      }
    );
  };


  /*
   * ========================================
   * SINCRONIZAR URL → STATE
   *
   * Esto permite:
   *
   * - entrar por URL directa
   * - back
   * - forward
   * ========================================
   */

  useEffect(() => {
    const categoryParam =
      searchParams.get(
        "category"
      );

    const sectorParam =
      searchParams.get(
        "sector"
      );

    const sortParam =
      searchParams.get(
        "sort"
      );


    /*
     * CATEGORY
     */

    const validCategory =
      categoryParam &&
      categories.some(
        (category) =>
          category.key ===
          categoryParam
      )
        ? categoryParam
        : "all";


    /*
     * SECTOR
     */

    const validSector =
      sectorParam &&
      sectors.some(
        (sector) =>
          sector.key ===
          sectorParam
      )
        ? sectorParam
        : "all";


    /*
     * SORT
     */

    const validSort:
      SortOption =
      sortParam ===
        "oldest" ||
      sortParam === "az"
        ? sortParam
        : "newest";


    setSelectedCategory(
      validCategory
    );

    setSelectedSector(
      validSector
    );

    setSortBy(
      validSort
    );
  }, [
    searchParams,
    categories,
    sectors
  ]);


  /*
   * ========================================
   * RESET PAGINACIÓN
   * ========================================
   */

  useEffect(() => {
    const initial =
      Math.min(
        PAGE_SIZE,
        projects.length
      );

    setVisibleCount(
      initial
    );

    setLastAnimatedCount(
      initial
    );
  }, [
    selectedCategory,
    selectedSector,
    disciplineKey,
    sortBy,
    projects.length
  ]);


  /*
   * ========================================
   * ANIMACIÓN FILTROS + CARDS
   * ========================================
   */

  useIsomorphicLayoutEffect(
    () => {
      if (
        !rootRef.current ||
        !gsap
      ) {
        return;
      }

      const ctx =
        gsap.context(
          () => {
            const tl =
              gsap.timeline({
                defaults: {
                  ease:
                    "power3.out"
                }
              });


            /*
             * FILTROS
             *
             * Solo primera vez.
             */

            if (
              filtersRef.current &&
              !filtersAnimatedRef.current
            ) {
              tl.from(
                filtersRef.current,
                {
                  opacity: 0,
                  y: 20,
                  duration: 0.5
                }
              );

              filtersAnimatedRef.current =
                true;
            }


            /*
             * CARDS
             *
             * Se animan cuando
             * cambia filtro/sort.
             */

            if (
              rowsRef.current
            ) {
              const items =
                rowsRef.current
                  .querySelectorAll(
                    ".card"
                  );

              if (
                items.length
              ) {
                tl.from(
                  items,
                  {
                    opacity: 0,
                    y: 20,
                    duration: 0.5,
                    stagger: 0.05
                  },
                  filtersAnimatedRef.current
                    ? 0
                    : "-=0.2"
                );
              }
            }
          },
          rootRef
        );

      return () =>
        ctx.revert();
    },
    [
      gsap,
      selectedCategory,
      selectedSector,
      disciplineKey,
      sortBy
    ]
  );


  /*
   * ========================================
   * FILTRO + SORT
   * ========================================
   */

  const filteredProjects =
    useMemo(() => {
      let result = disciplineKey
        ? projects.filter((project) => project.disciplines?.some(({key}) => key === disciplineKey))
        : [...projects];


      /*
       * CATEGORY
       */

      if (
        selectedCategory !==
        "all"
      ) {
        result =
          result.filter(
            (project) =>
              project.categoryKey ===
              selectedCategory
          );
      }


      /*
       * SECTOR
       */

      if (
        selectedSector !==
        "all"
      ) {
        result =
          result.filter(
            (project) =>
              project.sectorKey ===
              selectedSector
          );
      }


      /*
       * SORT
       */

      if (
        sortBy ===
          "newest" ||
        sortBy ===
          "oldest"
      ) {
        result.sort(
          (a, b) => {
            const dateA =
              new Date(
                a.createdAt
              ).getTime();

            const dateB =
              new Date(
                b.createdAt
              ).getTime();

            return sortBy ===
              "newest"
              ? dateB -
                  dateA
              : dateA -
                  dateB;
          }
        );
      }

      if (
        sortBy === "az"
      ) {
        result.sort(
          (a, b) =>
            a.client.localeCompare(
              b.client
            )
        );
      }

      return result;
    }, [
      projects,
      selectedCategory,
      selectedSector,
      disciplineKey,
      sortBy
    ]);


  /*
   * ========================================
   * PROYECTOS VISIBLES
   * ========================================
   */

  const visibleProjects =
    useMemo(
      () =>
        filteredProjects.slice(
          0,
          visibleCount
        ),
      [
        filteredProjects,
        visibleCount
      ]
    );


  /*
   * ========================================
   * ÍNDICE GLOBAL
   * ========================================
   */

  type ProjectWithIndex =
    ProjectCardWithMeta & {
      globalIndex: number;
    };

  const visibleWithIndex:
    ProjectWithIndex[] =
    useMemo(
      () =>
        visibleProjects.map(
          (
            project,
            index
          ) => ({
            ...project,
            globalIndex:
              index
          })
        ),
      [visibleProjects]
    );


  /*
   * ========================================
   * AGRUPAR
   * ========================================
   */

  const groupedProjects =
    useMemo(
      () =>
        groupProjectsAlternating<
          ProjectWithIndex
        >(
          visibleWithIndex,
          [5, 4]
        ),
      [visibleWithIndex]
    );


  /*
   * ========================================
   * FLAGS
   * ========================================
   */

  const isEmpty =
    filteredProjects.length ===
    0;

  const hasMore =
    visibleCount <
    filteredProjects.length;


  /*
   * ========================================
   * LOAD MORE
   * ========================================
   */

  const handleLoadMore =
    () => {
      setVisibleCount(
        (prev) => {
          const next =
            Math.min(
              prev +
                PAGE_SIZE,

              filteredProjects.length
            );

          setLastAnimatedCount(
            prev
          );

          return next;
        }
      );
    };


  /*
   * ========================================
   * ANIMAR SOLO NUEVOS
   * ========================================
   */

  useIsomorphicLayoutEffect(
    () => {
      if (
        !rowsRef.current ||
        !gsap
      ) {
        return;
      }

      const newCards =
        rowsRef.current
          .querySelectorAll(
            ".card--new"
          );

      if (
        newCards.length >
        0
      ) {
        gsap.from(
          newCards,
          {
            opacity: 0,
            y: 20,
            duration: 0.5,
            stagger: 0.05,
            ease:
              "power3.out",

            onComplete:
              () => {
                newCards.forEach(
                  (element) =>
                    element.classList.remove(
                      "card--new"
                    )
                );
              }
          }
        );
      }
    },
    [
      visibleCount,
      lastAnimatedCount,
      gsap
    ]
  );


  /*
   * ========================================
   * RENDER
   * ========================================
   */

  return (
    <section
      className="section__projects"
      ref={rootRef}
    >
      {/*<CursorTooltip targetSelector=".project-card" />*/}

      {/* =========================
          FILTROS
      ========================== */}

      <div
        className="projects__filters"
        ref={filtersRef}
      >
        <div className="filter__wrapper">

          {/* CATEGORY */}

          <div className="projects__filter__select">
            <label
              htmlFor="projectFilterCategory"
              className="projects__filter__label"
            >
              {tList(
                "filterCategoryLabel"
              )}
            </label>

            <select
              id="projectFilterCategory"
              value={
                selectedCategory
              }
              onChange={(
                event
              ) => {
                const value =
                  event.target
                    .value;

                setSelectedCategory(
                  value
                );

                updateSearchParams({
                  category: value,
                  discipline: null
                });
              }}
              className="projects__filter__dropdown"
            >
              <option value="all">
                {tList(
                  "filterAll"
                )}
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={
                      category.key
                    }
                    value={
                      category.key
                    }
                  >
                    {
                      category.label
                    }
                  </option>
                )
              )}
            </select>
          </div>


          {/* SECTOR */}

          <div className="projects__filter__select">
            <label
              htmlFor="projectFilterSector"
              className="projects__filter__label"
            >
              {tList(
                "filterSectorLabel"
              )}
            </label>

            <select
              id="projectFilterSector"
              value={
                selectedSector
              }
              onChange={(
                event
              ) => {
                const value =
                  event.target
                    .value;

                setSelectedSector(
                  value
                );

                updateSearchParams({
                  sector:
                    value
                });
              }}
              className="projects__filter__dropdown"
            >
              <option value="all">
                {tList(
                  "filterSectorAll"
                )}
              </option>

              {sectors.map(
                (sector) => (
                  <option
                    key={
                      sector.key
                    }
                    value={
                      sector.key
                    }
                  >
                    {
                      sector.label
                    }
                  </option>
                )
              )}
            </select>
          </div>
        </div>


        {/* SORT */}

        <div className="projects__filter__select">
          <label
            htmlFor="projectSort"
            className="projects__filter__label"
          >
            {tList(
              "sortLabel"
            )}
          </label>

          <select
            id="projectSort"
            value={sortBy}
            onChange={(
              event
            ) => {
              const value =
                event.target
                  .value as
                  SortOption;

              setSortBy(
                value
              );

              updateSearchParams({
                sort:
                  value
              });
            }}
            className="projects__filter__dropdown"
          >
            <option value="newest">
              {tList(
                "sortNewest"
              )}
            </option>

            <option value="oldest">
              {tList(
                "sortOldest"
              )}
            </option>

            <option value="az">
              {tList(
                "sortAZ"
              )}
            </option>
          </select>
        </div>
      </div>


      {activeDiscipline && (
        <div className="projects__discipline-filter">
          <span>
            {tList.rich("filterDiscipline", {
              label: activeDiscipline.label,
              strong: (chunks) => <strong>{chunks}</strong>,
            })}
          </span>
          <button type="button" onClick={() => updateSearchParams({discipline: null})}>
            <Svg variant="Cross" aria-hidden="true" />
            {tList("clearDiscipline")}
          </button>
        </div>
      )}

      {/* =========================
          GRID
      ========================== */}

      {isEmpty ? (
        <p className="projects__empty">
          {tList("empty")}
        </p>
      ) : (
        <>
          <div
            className="projects__rows"
            ref={rowsRef}
          >
            {groupedProjects.map(
              (
                group,
                index
              ) => {
                const isOddRow =
                  index % 2 === 0;

                const arrangedGroup =
                  reorderGroupForFeatured(
                    group,
                    index
                  );

                return (
                  <div
                    key={`group-${index}`}
                    className={`projects__row projects__row--${group.length} ${
                      isOddRow
                        ? "projects__row--odd"
                        : "projects__row--even"
                    }`}
                  >
                    {arrangedGroup.map(
                      (
                        project, cardIndex
                      ) => (
                        <ProjectCard
                          key={
                            project.slug
                          }
                          slug={
                            project.slug
                          }
                          client={
                            project.client
                          }
                          category={
                            project.category
                          }
                          cardDescription={
                            project.cardDescription
                          }
                          thumbnail={
                            project.thumbnail
                          }
                          isLarge={isOddRow && cardIndex === largeCardIndex(index)}
                          isNew={
                            project.globalIndex >=
                            lastAnimatedCount
                          }
                        />
                      )
                    )}
                  </div>
                );
              }
            )}
          </div>


          {/* LOAD MORE */}

          {hasMore && (
            <div className="projects__load-more">
              <button
                type="button"
                className="projects__load-more-btn"
                onClick={
                  handleLoadMore
                }
              >
                {tList(
                  "loadMore"
                )}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
