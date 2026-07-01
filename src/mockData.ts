import { User, Project, Task } from "./types";

export const INITIAL_CURRENT_USER: User = {
  id: "u1",
  name: "Sarah Johnson",
  avatar: "https://ui-avatars.com/api/?name=Sarah+Johnson&background=2563eb&color=fff&bold=true",
  email: "sarah.j@taskflow.io",
  role: "Project Manager"
};

export const INITIAL_TEAM_MEMBERS: User[] = [
  {
    id: "u1",
    name: "Sarah Johnson",
    avatar: "https://ui-avatars.com/api/?name=Sarah+Johnson&background=2563eb&color=fff&bold=true",
    email: "sarah.j@taskflow.io",
    role: "Project Manager"
  },
  {
    id: "u2",
    name: "David Chen",
    avatar: "https://ui-avatars.com/api/?name=David+Chen&background=10b981&color=fff&bold=true",
    email: "david.c@taskflow.io",
    role: "Frontend Developer"
  },
  {
    id: "u3",
    name: "Emily Carter",
    avatar: "https://ui-avatars.com/api/?name=Emily+Carter&background=ec4899&color=fff&bold=true",
    email: "emily.c@taskflow.io",
    role: "UI/UX Designer"
  },
  {
    id: "u4",
    name: "James Wilson",
    avatar: "https://ui-avatars.com/api/?name=James+Wilson&background=f59e0b&color=fff&bold=true",
    email: "james.w@taskflow.io",
    role: "QA Engineer"
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Website Redesign",
    description: "Marketing website refresh, SEO enhancements, and landing page designs.",
    progress: 72
  },
  {
    id: "p2",
    name: "Mobile App",
    description: "Customer iOS & Android mobile application core experiences.",
    progress: 35
  },
  {
    id: "p3",
    name: "Full Stack Dev",
    description: "Backend APIs, database integrations, and robust server architecture development.",
    progress: 0
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: "t1",
    title: "Design homepage",
    description: "Create high-fidelity homepage mockups for both desktop and mobile layouts. Ensure branding guidelines are fully applied.",
    projectId: "p1",
    status: "In Progress",
    priority: "High",
    dueDate: "2026-07-10",
    assigneeId: "u3",
    labels: ["Design", "UI"],
    comments: [
      {
        id: "c1",
        authorId: "u1",
        message: "Please use the updated branding colors in the hero header.",
        timestamp: "2026-07-01T09:00:00Z"
      }
    ]
  },
  {
    id: "t2",
    title: "Implement navigation",
    description: "Build responsive navigation layout, including sidebar and mobile bottom tab menus, matching the redesign designs.",
    projectId: "p1",
    status: "To Do",
    priority: "Medium",
    dueDate: "2026-07-08",
    assigneeId: "u2",
    labels: ["Frontend"],
    comments: []
  },
  {
    id: "t3",
    title: "QA testing",
    description: "Perform comprehensive cross-browser and cross-device testing of critical checkout paths.",
    projectId: "p2",
    status: "Review",
    priority: "High",
    dueDate: "2026-07-14",
    assigneeId: "u4",
    labels: ["QA"],
    comments: [
      {
        id: "c2",
        authorId: "u3",
        message: "Initial manual Chrome testing is completed. Found 2 minor issues with button focus outlines.",
        timestamp: "2026-07-01T11:15:00Z"
      }
    ]
  }
];
