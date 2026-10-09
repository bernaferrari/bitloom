import { installTopics } from "./content";
import { content as software } from "./topics/software";
import { content as systems } from "./topics/systems";
import { content as memory } from "./topics/memory";
import { content as parallel } from "./topics/parallel";
import { content as datapath } from "./topics/datapath";

// Each module brings a set of playable topics. Order doesn't matter.
installTopics([software, systems, memory, parallel, datapath]);
