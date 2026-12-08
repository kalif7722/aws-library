import curriculum from "./visual-course.json";

export const base = "/courses/aws-machine-learning-engineer-associate";
export const examGuide = "https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-02/";
export const availableModules = curriculum.modules.filter(module => module.lessons.length > 0);
export const totalLessons = availableModules.reduce((count, module) => count + module.lessons.length, 0);
