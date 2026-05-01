import { Router, type IRouter } from "express";
import healthRouter from "./health";
import roomsRouter from "./rooms";
import sectionsRouter from "./sections";
import subjectsRouter from "./subjects";
import facultyRouter from "./faculty";
import timeslotsRouter from "./timeslots";
import timetablesRouter from "./timetables";

const router: IRouter = Router();

router.use(healthRouter);
router.use(roomsRouter);
router.use(sectionsRouter);
router.use(subjectsRouter);
router.use(facultyRouter);
router.use(timeslotsRouter);
router.use(timetablesRouter);

export default router;
