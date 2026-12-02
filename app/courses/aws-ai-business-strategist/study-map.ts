export const base = "/courses/aws-ai-business-strategist";
export const guide = "https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/";
export const scope = guide + "aib-01-in-scope-services.html";

export const offerings = {
  bedrock: { name: "Amazon Bedrock", lookup: "Amazon Bedrock", link: "https://aws.amazon.com/bedrock/", role: "Use managed foundation models for generative AI applications." },
  sagemaker: { name: "Amazon SageMaker AI", lookup: "Amazon SageMaker AI", link: "https://aws.amazon.com/sagemaker/ai/", role: "Build, train, and deploy custom machine learning models." },
  quick: { name: "Amazon Quick", lookup: "Amazon Quick", link: "https://aws.amazon.com/quick/", role: "Help business users explore enterprise data and get answers in natural language." },
  caf: { name: "AWS Cloud Adoption Framework", lookup: "", link: "https://aws.amazon.com/cloud-adoption-framework/", role: "Assess organizational readiness and coordinate transformation." },
  responsibility: { name: "AWS shared responsibility model", lookup: "", link: "https://aws.amazon.com/compliance/shared-responsibility-model/", role: "Identify AWS and customer responsibilities for each cloud service." },
  pricing: { name: "AWS AI service pricing structures", lookup: "", link: "https://aws.amazon.com/bedrock/pricing/", role: "Compare usage-based, instance-based, and seat-based cost drivers." },
  explorer: { name: "AWS Cost Explorer", lookup: "AWS Cost Explorer", link: "https://aws.amazon.com/aws-cost-management/aws-cost-explorer/", role: "Analyze actual AWS cost and usage over time." },
  marketplace: { name: "AWS Marketplace", lookup: "AWS Marketplace", link: "https://aws.amazon.com/marketplace", role: "Evaluate procurement options, terms, and total cost for third-party products." },
  calculator: { name: "AWS Pricing Calculator", lookup: "", link: "https://calculator.aws/", role: "Estimate future AWS costs using workload assumptions." },
} as const;

type Offering = keyof typeof offerings;

export function offeringAnchor(key: Offering) {
  const { lookup } = offerings[key];
  return lookup ? `service-${lookup.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : key;
}
type Walkthrough = [title: string, scenario: string, steps: [string, string, string], evidence: string];
type Task = {
  id: string; module: string; title: string; services: Offering[];
  primary: Walkthrough; secondary: Walkthrough;
};

export const domains = [
  "AI Fundamentals and Literacy",
  "AI Strategy and Business Value Creation",
  "AI Governance and Responsible AI Leadership",
  "Business Readiness, Leadership, and AI Transformation",
];

export const tasks: Task[] = [
  {id:"1.1",module:"01",title:"Explain AI concepts and terminology",services:["sagemaker","bedrock"],
    primary:["Separate prediction from generation","A retailer wants a weekly unit forecast and a new product description.",["Identify the expected output of each request.","Use historical sales to forecast units. Give a generative model a product brief to draft the description.","Measure forecast error and review the description for factual accuracy."],"Compare the illustrative 420-unit forecast with actual sales. Check the generated copy against the product facts."],
    secondary:["Find a data gap before launch","Sales data is available, but holiday-return labels are missing.",["Identify what the proposed model must predict.","Check whether training and evaluation both contain representative holiday returns.","Hold that prediction until comparable labeled records are available."],"Confirm coverage by period and channel before retesting." ]},
  {id:"1.2",module:"02",title:"Choose an appropriate AI solution",services:["quick","bedrock","sagemaker"],
    primary:["Route three support needs","The team needs eligibility checks, ticket classification, and response drafts.",["Use fixed policy rules for eligibility.","Use a predictive classifier when labeled tickets support the routing task.","Use a generative model for drafts and keep consequential actions under human review."],"Test each output against its own standard: policy, labels, or factual quality."],
    secondary:["Reduce agent autonomy when evidence is weak","An agent can use tools but the policy and customer record disagree.",["Detect the conflict before executing an action.","Send the evidence and proposed action to an authorized reviewer.","Record the decision and monitor repeat conflicts."],"Replay the conflicting case and verify the agent takes no consequential action on its own."]},
  {id:"1.3",module:"03",title:"Apply generative AI techniques",services:["bedrock","sagemaker","quick"],
    primary:["Answer from a current policy","A returns assistant must cite the current rule.",["Retrieve the relevant policy version for the question.","Pass the question and retrieved text to the model.","Validate the answer and citation against the current source."],"Test an exception and a question whose answer is absent from the source."],
    secondary:["Choose a change for inconsistent drafts","Facts are current, but a draft frequently ignores the required format.",["Test a structured prompt with examples.","Compare formatting and factual accuracy on the same held-out set.","Consider fine-tuning only if repeatable behavior is still inadequate and the data and cost are justified."],"Track valid-format rate alongside factual errors before choosing an approach."]},
  {id:"2.1",module:"04",title:"Align AI strategy to business objectives",services:["marketplace","caf"],
    primary:["Select a pilot tied to a business goal","Support leaders want fewer reopened cases.",["Define reopened cases as the outcome and record a baseline.","Compare a rule change, AI drafting, and vendor options against the same outcome and constraints.","Fund a reversible pilot with an owner and a stopping criterion."],"Approve expansion only if repeat contacts fall without lowering answer quality."],
    secondary:["Evaluate build, buy, or partner","A vendor demo looks strong, but export and integration terms are unclear.",["Compare time to value, control, and recurring obligations.","Test data export and assess integration and exit costs.","Document the fallback before choosing an option."],"Require a sample export and an agreed ownership model."]},
  {id:"2.2",module:"05",title:"Measure and demonstrate AI business value",services:["pricing","calculator","explorer"],
    primary:["Estimate the time saved by a pilot","Illustrative average handling time falls from 12 to 8 minutes in the pilot queue and 14 to 13 in a comparison queue.",["Measure the 4-minute pilot change.","Subtract the 1-minute comparison improvement under a comparable-trends assumption.","Check whether the 3-minute estimate can translate into capacity or cash savings."],"Verify comparable pre-pilot trends, case mix, and quality."],
    secondary:["Reconcile a cost forecast with actual spend","Monthly spend exceeds the approved forecast.",["Rebuild the estimate using actual volume and unit assumptions.","Compare the same time period using Cost Explorer.","Identify the driver and assign an owner before changing capacity or scope."],"Report the variance separately from benefit and adoption measures."]},
  {id:"2.3",module:"06",title:"Position AI for competitive advantage",services:["marketplace"],
    primary:["Decide where to invest for advantage","A competitor offers a generic assistant and your company has deeper service history.",["Baseline public competitor capabilities.","Identify a customer problem where proprietary data creates a measurable advantage.","Choose an investment and validate it with customer evidence."],"Compare customer outcomes against the market baseline over repeated periods."],
    secondary:["Separate a feature win from a business-model shift","A document tool saves staff time, and a new service offer might generate revenue.",["Measure the operational gain separately.","Test willingness to pay for the new service.","Fund either or both based on evidence and ability to defend the advantage."],"Check actual customer demand before treating the offer as a growth investment."]},
  {id:"3.1",module:"07",title:"Apply responsible AI principles",services:["bedrock","sagemaker"],
    primary:["Review a subgroup gap before launch","A support assistant performs well overall but misses more requests in one group.",["Compare error rates across relevant groups.","Identify likely harm and name a human reviewer for uncertain cases.","Delay expansion until the review process and subgroup performance are validated."],"Re-evaluate on representative cases and record the residual risk."],
    secondary:["Test robustness and operator control","A refund request omits the order ID.",["Verify the assistant asks for the missing information.","Pause automation in a test run.","Confirm that pending cases reach manual review."],"Retain the example response and the manual-queue confirmation."]},
  {id:"3.2",module:"08",title:"Establish AI governance and compliance",services:["responsibility","caf"],
    primary:["Turn an obligation into a control","Only approved support staff may access customer documents.",["Name the accountable owner and define approved roles.","Apply read-only access for the necessary documents.","Test both permitted and denied requests, then retain the evidence."],"An approval record and both test results demonstrate how the policy is enforced."],
    secondary:["Assign obligations across teams","A managed AI service is used with company documents.",["Identify the service-specific responsibility boundary.","Assign customer data, permissions, and output review to named owners.","Document review cadence and escalation contacts."],"Match each obligation to an actual control and evidence owner."]},
  {id:"3.3",module:"09",title:"Identify and mitigate enterprise AI risks",services:["bedrock","sagemaker","responsibility"],
    primary:["Recover from stale policy answers","An assistant cites an outdated travel policy.",["Move affected questions to a manual fallback.","Refresh the source and rerun known policy questions.","Verify answers and citations before the owner approves recovery."],"The latest policy supports each test answer and the owner signs off."],
    secondary:["Distinguish quality drift from a security signal","Grounding worsens while access logs also show unusual activity.",["Route the access signal to security for investigation.","Route answer quality to the owner of the model and its sources.","Track both incidents separately and verify each mitigation."],"Check access evidence and grounding results independently before declaring recovery."]},
  {id:"4.1",module:"10",title:"Assess AI readiness and maturity",services:["caf"],
    primary:["Find the constraint before the pilot","A sponsor and model are ready, but the team lacks approved ticket access.",["Check leadership, people, data, technology, and governance evidence.","Identify the access dependency and assign its owner.","Defer live use until the owner verifies scoped access."],"Record the authorization and run a representative access test."],
    secondary:["Distinguish an isolated success from repeatable capability","One team ships a pilot while others lack an evaluation process.",["Separate project readiness from organizational maturity.","Identify the repeatable evaluation and approval capabilities that are missing.","Prioritize the shared capabilities that unblock other teams."],"Check whether a second team can repeat the process with clear ownership."]},
  {id:"4.2",module:"11",title:"Establish data and infrastructure foundations",services:["caf","responsibility"],
    primary:["Verify a join before scaling","An order and its delivery record use different capitalization in their IDs.",["Confirm both systems use the same identifier definition.","Normalize case only when it preserves identity.","Validate a sample including missing and duplicate IDs."],"Prove that known orders match correctly and identify unmatched records."],
    secondary:["Approve a governed data feed","A pilot needs a reliable ticket pipeline with controlled access.",["Check freshness and capacity under expected peak demand.","Approve the purpose, access roles, and retention expectations.","Assign monitoring and resolve gaps before expanding."],"Confirm peak test results, pipeline freshness, and audit evidence."]},
  {id:"4.3",module:"12",title:"Lead change and build workforce capabilities",services:["caf"],
    primary:["Match training to the adoption barrier","Support staff worry the tool will replace their roles.",["Clarify the role change and invite staff to co-design an initial pilot.","Provide task-specific training for routing and exceptions.","Ask champions to surface problems and measure adoption and quality."],"Evaluate usage and handling quality together with staff feedback."],
    secondary:["Redesign escalation around human judgment","Routine cases are easy to route, but unclear cases carry greater customer impact.",["Define which cases can use AI suggestions.","Assign people to review unclear or consequential cases.","Monitor review load and provide feedback to the pilot owner."],"Use a trial to verify that exceptions reach people with enough time to act."]},
  {id:"4.4",module:"13",title:"Scale pilots to enterprise deployments",services:["caf","explorer","responsibility"],
    primary:["Roll out in waves with a fallback","One support team is ready, while another has data gaps.",["Set a quality and capacity gate for each wave.","Expand the ready team and resolve the other team's data issue.","Return to manual routing if quality drops below the agreed threshold."],"Verify results after each wave and test the fallback before expanding."],
    secondary:["Use a center of excellence to support adoption","Several teams need common controls but have different release schedules.",["Publish reusable evaluation and governance practices.","Give teams responsibility for local rollout and evidence.","Collect feedback and update guidance when recurring problems emerge."],"Verify that teams can use shared controls without waiting for a central release queue."]},
];
